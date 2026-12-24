// ============================================================================
// S.R.S Thavudu Mill — Supabase Edge Function: `admin-security-notify`
// Phase 2, Step 7
// ----------------------------------------------------------------------------
// Server-side enforcement for:
//   1. Single-Admin email check + 3-attempt failed-password lockout (20-min cooldown)
//   2. Mandatory email alert on EVERY successful MFA-verified Admin login
//   3. Immediate security alert email on failed-login lockout
//   4. Confirmation email on password change & global session revocation
//   5. Tamper-resistant server-side audit logging (`admin_audit_logs`)
//
// REQUIRED SUPABASE EDGE FUNCTION SECRETS (Dashboard -> Edge Functions -> Secrets):
//   SUPABASE_URL              (auto-injected by Supabase)
//   SUPABASE_ANON_KEY         (auto-injected by Supabase)
//   SUPABASE_SERVICE_ROLE_KEY (auto-injected by Supabase — NEVER put in frontend!)
//   ADMIN_EMAIL               (your single authorized Admin email address)
//   RESEND_API_KEY            (free key from https://resend.com)
//   ALERT_FROM_EMAIL          (e.g. "S.R.S Security <onboarding@resend.dev>")
//   ADMIN_PANEL_URL           (e.g. "https://your-site.pages.dev/admin/")
//   ALLOWED_ORIGIN            (optional, e.g. "https://your-site.pages.dev")
// ============================================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const MAX_FAILED_ATTEMPTS = 3;
const LOCKOUT_MINUTES = 20;

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ADMIN_EMAIL = (Deno.env.get("ADMIN_EMAIL") ?? "").trim().toLowerCase();
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const ALERT_FROM_EMAIL = Deno.env.get("ALERT_FROM_EMAIL") ?? "S.R.S Security <onboarding@resend.dev>";
const ADMIN_PANEL_URL = Deno.env.get("ADMIN_PANEL_URL") ?? "https://YOUR_SITE/admin/";
const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_ORIGIN") ?? "*";

function corsHeaders(origin: string | null) {
  const allowOrigin =
    ALLOWED_ORIGIN === "*" ? "*" : origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json; charset=utf-8",
  };
}

function jsonResp(body: Record<string, unknown>, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(origin) });
}

function getClientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "Unavailable"
  );
}

function parseBrowserAndDevice(ua: string): { browser: string; device: string } {
  const s = ua || "";
  let browser = "Unknown Browser";
  if (/Edg\//i.test(s)) browser = "Microsoft Edge";
  else if (/OPR\//i.test(s)) browser = "Opera";
  else if (/Chrome\//i.test(s) && !/Edg\//i.test(s)) browser = "Google Chrome";
  else if (/Firefox\//i.test(s)) browser = "Mozilla Firefox";
  else if (/Safari\//i.test(s) && !/Chrome\//i.test(s)) browser = "Safari";

  let device = "Unknown Device";
  if (/Android/i.test(s)) device = "Android Phone / Tablet";
  else if (/iPhone/i.test(s)) device = "iPhone";
  else if (/iPad/i.test(s)) device = "iPad";
  else if (/Windows/i.test(s)) device = "Windows PC";
  else if (/Macintosh|Mac OS/i.test(s)) device = "Mac";
  else if (/Linux/i.test(s)) device = "Linux Device";

  return { browser, device };
}

function formatIST(date = new Date()): { dateStr: string; timeStr: string } {
  const dateStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
  const timeStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
  return { dateStr, timeStr: `${timeStr} IST` };
}

function escapeHtml(str: string): string {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Sends a transactional security alert email via Resend API.
 * Wrapped defensively: email delivery issues NEVER bypass or break authorization!
 */
async function sendAlertEmail(subject: string, html: string): Promise<boolean> {
  if (!RESEND_API_KEY || !ADMIN_EMAIL) {
    console.warn("[admin-security-notify] Missing RESEND_API_KEY or ADMIN_EMAIL secret.");
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: ALERT_FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject,
        html,
      }),
    });
    if (!res.ok) {
      console.error("[admin-security-notify] Resend API error:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[admin-security-notify] Email fetch failed:", err);
    return false;
  }
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const padded = part.replaceAll("-", "+").replaceAll("_", "/").padEnd(Math.ceil(part.length / 4) * 4, "=");
    return JSON.parse(atob(padded));
  } catch (_) {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") {
    return jsonResp({ error: "Method not allowed" }, 405, origin);
  }
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !ADMIN_EMAIL) {
    return jsonResp({ error: "Server security secrets are not configured." }, 500, origin);
  }

  const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const supabaseAnon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") ?? "Unknown";
  const { browser, device } = parseBrowserAndDevice(ua);
  const { dateStr, timeStr } = formatIST();

  let payload: Record<string, unknown> = {};
  try {
    payload = await req.json();
  } catch (_) {
    return jsonResp({ error: "Invalid JSON body" }, 400, origin);
  }

  const action = String(payload.action ?? "");

  async function logAudit(eventType: string, emailText: string, extraInfo = "") {
    try {
      await supabaseAdmin.from("admin_audit_logs").insert({
        admin_email: emailText,
        event_type: eventType,
        ip_address: ip,
        device_info: `${device} | ${browser} | ${ua}${extraInfo ? ` | ${extraInfo}` : ""}`.slice(0, 500),
      });
    } catch (err) {
      console.error("[admin-security-notify] Failed to write audit log:", err);
    }
  }

  // ========================================================================
  // ACTION 1: Server-side Email Check + Lockout + Password Verification
  // ========================================================================
  if (action === "check_and_login") {
    const email = String(payload.email ?? "").trim().toLowerCase();
    const password = String(payload.password ?? "");

    if (!email || !password) {
      return jsonResp({ error: "Email and password are required." }, 400, origin);
    }

    // Fetch lockout state
    const { data: stateRow } = await supabaseAdmin
      .from("admin_security_state")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    const nowMs = Date.now();
    const lockedUntilMs = stateRow?.locked_until ? new Date(stateRow.locked_until).getTime() : 0;

    if (lockedUntilMs > nowMs) {
      const minsLeft = Math.max(1, Math.ceil((lockedUntilMs - nowMs) / 60000));
      await logAudit("login_failed", email, `Blocked by cooldown (${minsLeft}m left)`);
      return jsonResp(
        {
          error: `Too many failed attempts. Admin login is temporarily locked for ${minsLeft} more minute(s).`,
          locked: true,
          minutesRemaining: minsLeft,
        },
        429,
        origin
      );
    }

    // Enforce single authorized Admin email on the server side
    if (email !== ADMIN_EMAIL) {
      await logAudit("login_failed", email, "Unauthorized email rejected");
      return jsonResp(
        { error: "Access denied. This email is not authorized for Admin access." },
        403,
        origin
      );
    }

    // Verify password via Supabase Auth
    const { data: authData, error: authErr } = await supabaseAnon.auth.signInWithPassword({
      email,
      password,
    });

    if (authErr || !authData.session) {
      const nextAttempts = Number(stateRow?.failed_attempts ?? 0) + 1;
      const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
      const lockUntilIso = shouldLock
        ? new Date(nowMs + LOCKOUT_MINUTES * 60 * 1000).toISOString()
        : null;

      await supabaseAdmin
        .from("admin_security_state")
        .upsert({
          id: 1,
          failed_attempts: nextAttempts,
          locked_until: lockUntilIso,
          last_failed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

      await logAudit(
        shouldLock ? "account_locked" : "login_failed",
        email,
        `Wrong password (attempt ${nextAttempts}/${MAX_FAILED_ATTEMPTS})`
      );

      if (shouldLock) {
        const subject = `🚨 SECURITY ALERT: S.R.S Admin Login Locked (${MAX_FAILED_ATTEMPTS} Failed Attempts)`;
        const html = `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
            <div style="background:#991B1B;color:#fff;padding:18px 22px">
              <h2 style="margin:0;font-size:18px">S.R.S Thavudu Mill — Security Alert</h2>
            </div>
            <div style="padding:22px;color:#1f2937;line-height:1.6">
              <p><strong>${MAX_FAILED_ATTEMPTS} consecutive incorrect password attempts</strong> were made on your Admin Panel.</p>
              <p>Further login attempts have been <strong>temporarily blocked for ${LOCKOUT_MINUTES} minutes</strong>.</p>
              <table style="width:100%;border-collapse:collapse;background:#f9fafb;border-radius:8px;margin:14px 0">
                <tr><td style="padding:8px 12px;font-weight:bold">Date &amp; Time</td><td style="padding:8px 12px">${escapeHtml(dateStr)}, ${escapeHtml(timeStr)}</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Device</td><td style="padding:8px 12px">${escapeHtml(device)}</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Browser</td><td style="padding:8px 12px">${escapeHtml(browser)}</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">IP Address</td><td style="padding:8px 12px">${escapeHtml(ip)}</td></tr>
              </table>
              <p style="font-size:13px;color:#4b5563">If this wasn't you, wait for the cooldown, sign in with your Authenticator App, immediately change your password, and click <strong>Revoke All Active Sessions</strong>.</p>
              <p><a href="${escapeHtml(ADMIN_PANEL_URL)}" style="display:inline-block;background:#1E4635;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Open Admin Security Panel</a></p>
            </div>
          </div>`;
        const emailSent = await sendAlertEmail(subject, html);
        return jsonResp(
          {
            error: `Account temporarily locked for ${LOCKOUT_MINUTES} minutes after ${MAX_FAILED_ATTEMPTS} failed password attempts. A security alert has been sent to the registered Admin email.`,
            locked: true,
            minutesRemaining: LOCKOUT_MINUTES,
            emailSent,
          },
          429,
          origin
        );
      }

      const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - nextAttempts);
      return jsonResp(
        {
          error: `Incorrect password. ${remaining} attempt(s) remaining before temporary lockout.`,
          attemptsRemaining: remaining,
        },
        401,
        origin
      );
    }

    // Password OK -> reset failed counter; return session strictly for MFA (aal2) step!
    await supabaseAdmin
      .from("admin_security_state")
      .upsert({
        id: 1,
        failed_attempts: 0,
        locked_until: null,
        updated_at: new Date().toISOString(),
      });

    return jsonResp(
      {
        session: {
          access_token: authData.session.access_token,
          refresh_token: authData.session.refresh_token,
        },
        mfaRequired: true,
      },
      200,
      origin
    );
  }

  // ========================================================================
  // All remaining actions REQUIRE a valid authenticated Admin JWT!
  // ========================================================================
  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return jsonResp({ error: "Missing authorization token." }, 401, origin);
  }

  const { data: userRes, error: userErr } = await supabaseAdmin.auth.getUser(token);
  const user = userRes?.user;
  if (userErr || !user || (user.email ?? "").toLowerCase() !== ADMIN_EMAIL) {
    return jsonResp({ error: "Unauthorized user." }, 403, origin);
  }

  const jwtPayload = decodeJwtPayload(token);
  const aal = String(jwtPayload?.aal ?? "");

  // ========================================================================
  // ACTION 2: Mandatory Email Alert on EVERY Successful MFA Login (`aal2`)
  // ========================================================================
  if (action === "notify_login_success") {
    if (aal !== "aal2") {
      return jsonResp(
        { error: "MFA verification (Authenticator App OTP) is required before completing login." },
        403,
        origin
      );
    }

    await supabaseAdmin
      .from("admin_security_state")
      .upsert({
        id: 1,
        failed_attempts: 0,
        locked_until: null,
        last_success_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

    await logAudit("login_success", user.email ?? ADMIN_EMAIL, "MFA (aal2) verified");

    const subject = `✅ Admin Login Alert — S.R.S Thavudu Mill (${dateStr})`;
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
        <div style="background:#1E4635;color:#fff;padding:18px 22px">
          <h2 style="margin:0;font-size:18px">S.R.S Thavudu Mill — Admin Login Alert</h2>
        </div>
        <div style="padding:22px;color:#1f2937;line-height:1.6">
          <p style="font-size:15px;font-weight:bold;color:#111827">Someone has successfully accessed your S.R.S Thavudu Mill Admin Panel. Was this you?</p>
          <table style="width:100%;border-collapse:collapse;background:#f3ece0;border-radius:8px;margin:14px 0">
            <tr><td style="padding:8px 12px;font-weight:bold">Date</td><td style="padding:8px 12px">${escapeHtml(dateStr)}</td></tr>
            <tr><td style="padding:8px 12px;font-weight:bold">Time</td><td style="padding:8px 12px">${escapeHtml(timeStr)}</td></tr>
            <tr><td style="padding:8px 12px;font-weight:bold">Device</td><td style="padding:8px 12px">${escapeHtml(device)}</td></tr>
            <tr><td style="padding:8px 12px;font-weight:bold">Browser</td><td style="padding:8px 12px">${escapeHtml(browser)}</td></tr>
            <tr><td style="padding:8px 12px;font-weight:bold">IP Address</td><td style="padding:8px 12px">${escapeHtml(ip)}</td></tr>
            <tr><td style="padding:8px 12px;font-weight:bold">User-Agent</td><td style="padding:8px 12px;font-size:12px;word-break:break-all">${escapeHtml(ua)}</td></tr>
          </table>
          <p style="font-size:13px;color:#374151">
            <strong>If this was NOT you:</strong><br>
            1. Open your Admin Panel immediately.<br>
            2. Click <strong>Revoke All Active Sessions</strong> to log out every device.<br>
            3. Change your Admin password right away and review your audit logs.
          </p>
          <p><a href="${escapeHtml(ADMIN_PANEL_URL)}" style="display:inline-block;background:#991B1B;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Report &amp; Revoke Active Sessions</a></p>
        </div>
      </div>`;

    const emailSent = await sendAlertEmail(subject, html);
    return jsonResp({ ok: true, emailSent }, 200, origin);
  }

  // ========================================================================
  // ACTION 3: Password Change Confirmation Email
  // ========================================================================
  if (action === "notify_password_change") {
    await logAudit("password_change", user.email ?? ADMIN_EMAIL);

    const subject = `🔐 Password Changed — S.R.S Thavudu Mill Admin Panel`;
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
        <div style="background:#1E4635;color:#fff;padding:18px 22px">
          <h2 style="margin:0;font-size:18px">Password Change Confirmed</h2>
        </div>
        <div style="padding:22px;color:#1f2937;line-height:1.6">
          <p>Your <strong>S.R.S Thavudu Mill Admin Panel</strong> password was just changed.</p>
          <table style="width:100%;border-collapse:collapse;background:#f9fafb;border-radius:8px;margin:14px 0">
            <tr><td style="padding:8px 12px;font-weight:bold">Date &amp; Time</td><td style="padding:8px 12px">${escapeHtml(dateStr)}, ${escapeHtml(timeStr)}</td></tr>
            <tr><td style="padding:8px 12px;font-weight:bold">Device / Browser</td><td style="padding:8px 12px">${escapeHtml(device)} — ${escapeHtml(browser)}</td></tr>
            <tr><td style="padding:8px 12px;font-weight:bold">IP Address</td><td style="padding:8px 12px">${escapeHtml(ip)}</td></tr>
          </table>
          <p style="font-size:13px;color:#991B1B">If you did NOT make this change, contact your Supabase account owner immediately and reset your account.</p>
        </div>
      </div>`;

    const emailSent = await sendAlertEmail(subject, html);
    return jsonResp({ ok: true, emailSent }, 200, origin);
  }

  // ========================================================================
  // ACTION 4: Secure Logout Audit
  // ========================================================================
  if (action === "log_logout") {
    await logAudit("logout", user.email ?? ADMIN_EMAIL);
    return jsonResp({ ok: true }, 200, origin);
  }

  // ========================================================================
  // ACTION 5: Global Session Revocation (Logs out EVERY active device)
  // ========================================================================
  if (action === "revoke_all_sessions") {
    await logAudit("sessions_revoked", user.email ?? ADMIN_EMAIL, "Global sign-out triggered");
    const { error: revokeErr } = await supabaseAdmin.auth.admin.signOut(user.id, "global");
    if (revokeErr) {
      return jsonResp({ error: "Could not revoke all sessions server-side.", detail: revokeErr.message }, 500, origin);
    }

    const subject = `🔒 All Active Sessions Revoked — S.R.S Thavudu Mill`;
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
        <div style="background:#1E4635;color:#fff;padding:18px 22px">
          <h2 style="margin:0;font-size:18px">All Active Sessions Revoked</h2>
        </div>
        <div style="padding:22px;color:#1f2937;line-height:1.6">
          <p>All active Admin Panel sessions on every device were revoked on <strong>${escapeHtml(dateStr)}, ${escapeHtml(timeStr)}</strong> from <strong>${escapeHtml(ip)}</strong> (${escapeHtml(device)} / ${escapeHtml(browser)}).</p>
          <p>You will need your password and Authenticator App OTP to sign in again.</p>
        </div>
      </div>`;
    const emailSent = await sendAlertEmail(subject, html);
    return jsonResp({ ok: true, emailSent }, 200, origin);
  }

  return jsonResp({ error: `Unknown action: ${action}` }, 400, origin);
});
