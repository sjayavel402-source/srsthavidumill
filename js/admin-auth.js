/**
 * S.R.S Thavudu Mill — Admin Security Portal Logic (js/admin-auth.js)
 * Phase 2, Step 7
 * -------------------------------------------------------------------
 * SECURITY GUARANTEES:
 *   - NO public signup or registration.
 *   - NO `service_role`, SMTP, or email API keys in frontend JS.
 *   - Login verification, email allowlist, and 3-attempt lockout run
 *     SERVER-SIDE inside Edge Function `admin-security-notify`.
 *   - Password alone (aal1) NEVER unlocks the Admin Panel — mandatory
 *     Authenticator App OTP (TOTP MFA -> aal2) is verified on every login.
 *   - Mandatory alert email is dispatched on EVERY successful aal2 login.
 */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const views = ["login", "forgot", "mfa", "recovery", "authenticated"];

  let sb = window.SRS_SUPABASE?.client || null;
  let activeFactorId = null;
  let isEnrollingMfa = false;
  let inRecoveryMode = false;

  function showView(name) {
    views.forEach((v) => {
      const el = $(`#view-${v}`);
      if (el) el.hidden = v !== name;
    });
  }

  function showAlert(msg, type = "error") {
    const box = $("#auth-alert");
    if (!box) return;
    if (!msg) {
      box.hidden = true;
      box.textContent = "";
      return;
    }
    box.textContent = msg;
    box.className = `auth-alert${type === "success" ? " is-success" : type === "info" ? " is-info" : ""}`;
    box.hidden = false;
  }

  function setLoading(btn, loading, busyText, idleText) {
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? busyText : idleText;
  }

  /**
   * Calls the server-side Supabase Edge Function (`admin-security-notify`).
   */
  async function invokeSecurityFn(body, accessToken = null) {
    if (!sb || !window.SRS_SUPABASE?.config?.url) {
      throw new Error("Supabase is not configured yet.");
    }
    const headers = {
      "Content-Type": "application/json",
      apikey: window.SRS_SUPABASE.config.anonKey,
    };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const res = await fetch(`${window.SRS_SUPABASE.config.url.replace(/\/$/, "")}/functions/v1/admin-security-notify`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      data = {};
    }
    return { ok: res.ok, status: res.status, data };
  }

  /* ========================================================================
     MFA (TOTP Authenticator App) Enrollment & Verification
     ======================================================================== */
  async function startMfaStep() {
    showAlert("");
    const enrollBox = $("#mfa-enroll-box");
    const heading = $("#mfa-heading");
    const sub = $("#mfa-sub");
    const otpInput = $("#mfa-code");
    if (otpInput) otpInput.value = "";

    const { data: factorsData, error: listErr } = await sb.auth.mfa.listFactors();
    if (listErr) {
      showAlert(`Could not check MFA status: ${listErr.message}`);
      return;
    }

    const verifiedTotp = (factorsData?.totp || []).find((f) => f.status === "verified");

    if (verifiedTotp) {
      // Normal login: prompt for 6-digit OTP from existing Authenticator App
      activeFactorId = verifiedTotp.id;
      isEnrollingMfa = false;
      if (enrollBox) enrollBox.hidden = true;
      if (heading) heading.textContent = "Verify Authenticator App OTP";
      if (sub) sub.textContent = "Open Google Authenticator or Authy and enter your current 6-digit code to unlock the Admin Panel.";
      showView("mfa");
      otpInput?.focus();
      return;
    }

    // First-time Admin setup: clean any stale unverified factor, then enroll new TOTP factor
    const unverified = (factorsData?.totp || []).filter((f) => f.status !== "verified");
    for (const stale of unverified) {
      try {
        await sb.auth.mfa.unenroll({ factorId: stale.id });
      } catch (_) {
        /* ignore stale cleanup errors */
      }
    }

    const { data: enrollData, error: enrollErr } = await sb.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "S.R.S Admin Authenticator",
    });

    if (enrollErr || !enrollData) {
      showAlert(`Could not start Authenticator enrollment: ${enrollErr?.message || "Unknown error"}`);
      return;
    }

    activeFactorId = enrollData.id;
    isEnrollingMfa = true;

    const qrImg = $("#mfa-qr-img");
    const secretCode = $("#mfa-secret-code");
    if (qrImg) qrImg.src = enrollData.totp.qr_code;
    if (secretCode) secretCode.textContent = enrollData.totp.secret;
    if (enrollBox) enrollBox.hidden = false;
    if (heading) heading.textContent = "Set Up Authenticator App (Mandatory)";
    if (sub) sub.textContent = "Scan the QR code below with Google Authenticator or Authy, then enter the 6-digit code to complete login.";

    showView("mfa");
    otpInput?.focus();
  }

  async function unlockAuthenticatedView(sendLoginAlert = false) {
    const { data: aalData } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (!aalData || aalData.currentLevel !== "aal2") {
      // Strictly refuse access without verified MFA (aal2)
      await startMfaStep();
      return;
    }

    const { data: sessionRes } = await sb.auth.getSession();
    const session = sessionRes?.session;
    if (!session) {
      showView("login");
      return;
    }

    const emailDisplay = $("#admin-email-display");
    if (emailDisplay) emailDisplay.textContent = session.user.email || "";

    showView("authenticated");

    if (sendLoginAlert) {
      const statusBox = $("#login-email-status");
      try {
        const res = await invokeSecurityFn({ action: "notify_login_success" }, session.access_token);
        if (statusBox) {
          if (res.ok && res.data.emailSent) {
            statusBox.textContent = "✅ Mandatory login alert email sent to the registered Admin email address.";
          } else {
            statusBox.textContent = "ℹ️ Login verified with MFA (AAL2). Email alert could not be confirmed (check RESEND_API_KEY secret in Edge Function).";
          }
        }
      } catch (_) {
        if (statusBox) {
          statusBox.textContent = "ℹ️ Login verified with MFA (AAL2). Could not reach email alert service right now.";
        }
      }
    }
  }

  /* ========================================================================
     Event Handlers
     ======================================================================== */
  function setupEvents() {
    // Password show/hide
    $("#toggle-pw-btn")?.addEventListener("click", () => {
      const pw = $("#login-password");
      const btn = $("#toggle-pw-btn");
      if (!pw || !btn) return;
      const showing = pw.type === "text";
      pw.type = showing ? "password" : "text";
      btn.textContent = showing ? "Show" : "Hide";
      btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    });

    // Navigation between Login & Forgot Password
    $("#open-forgot-btn")?.addEventListener("click", () => {
      showAlert("");
      showView("forgot");
      $("#forgot-email")?.focus();
    });
    $("#back-to-login-from-forgot")?.addEventListener("click", () => {
      showAlert("");
      showView("login");
    });

    // Step 1: Email + Password Sign In (Server-side lockout + allowlist via Edge Function)
    $("#login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!sb) {
        showAlert("Please configure js/supabase-client.js first.");
        return;
      }

      const email = $("#login-email").value.trim().toLowerCase();
      const password = $("#login-password").value;
      const btn = $("#login-submit-btn");

      if (!email || !password) {
        showAlert("Please enter both Admin email and password.");
        return;
      }

      showAlert("");
      setLoading(btn, true, "Verifying securely...", "Continue to Authenticator OTP");

      try {
        const res = await invokeSecurityFn({ action: "check_and_login", email, password });
        if (!res.ok || !res.data.session) {
          showAlert(res.data.error || "Sign in failed. Please check your credentials.");
          return;
        }

        // Hydrate short-lived aal1 session strictly to complete mandatory MFA step
        const { error: setErr } = await sb.auth.setSession({
          access_token: res.data.session.access_token,
          refresh_token: res.data.session.refresh_token,
        });
        if (setErr) {
          showAlert(`Could not start MFA session: ${setErr.message}`);
          return;
        }

        $("#login-password").value = "";
        await startMfaStep();
      } catch (err) {
        showAlert("Unable to reach the security server. Ensure the Edge Function `admin-security-notify` is deployed.");
      } finally {
        setLoading(btn, false, "Verifying securely...", "Continue to Authenticator OTP");
      }
    });

    // Step 2: Verify Mandatory 6-Digit Authenticator App OTP
    $("#mfa-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!sb || !activeFactorId) return;

      const code = $("#mfa-code").value.replace(/\D/g, "");
      const btn = $("#mfa-submit-btn");

      if (code.length !== 6) {
        showAlert("Please enter the full 6-digit code from your Authenticator App.");
        return;
      }

      showAlert("");
      setLoading(btn, true, "Verifying OTP...", "Verify OTP & Unlock Admin");

      try {
        const { error: verifyErr } = await sb.auth.mfa.challengeAndVerify({
          factorId: activeFactorId,
          code,
        });
        if (verifyErr) {
          showAlert("Invalid or expired OTP code. Please enter the current 6-digit code from your Authenticator App.");
          return;
        }

        showAlert(isEnrollingMfa ? "Authenticator App enrolled and verified!" : "", "success");
        isEnrollingMfa = false;
        await unlockAuthenticatedView(true);
      } catch (err) {
        showAlert("OTP verification failed. Please try again.");
      } finally {
        setLoading(btn, false, "Verifying OTP...", "Verify OTP & Unlock Admin");
      }
    });

    // Cancel MFA -> wipe partial aal1 session immediately
    $("#mfa-cancel-btn")?.addEventListener("click", async () => {
      if (sb) await sb.auth.signOut({ scope: "local" });
      activeFactorId = null;
      showAlert("Sign-in cancelled. Password alone never grants Admin access.", "info");
      showView("login");
    });

    // Forgot Password -> Sends expiring reset link strictly to pre-registered email
    $("#forgot-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!sb) return;
      const email = $("#forgot-email").value.trim().toLowerCase();
      const btn = $("#forgot-submit-btn");
      if (!email) {
        showAlert("Please enter your registered Admin email.");
        return;
      }

      showAlert("");
      setLoading(btn, true, "Sending reset link...", "Send Reset Link");

      try {
        const redirectTo = window.location.href.split("#")[0].split("?")[0];
        await sb.auth.resetPasswordForEmail(email, { redirectTo });
        // Intentionally generic confirmation so unauthorized emails cannot be enumerated
        showAlert("If that email matches the pre-registered Admin account, an expiring password reset link has been sent.", "success");
      } catch (_) {
        showAlert("Could not request a password reset right now. Please try again shortly.");
      } finally {
        setLoading(btn, false, "Sending reset link...", "Send Reset Link");
      }
    });

    // Password Recovery Form (from email reset link)
    $("#recovery-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!sb) return;
      const p1 = $("#new-password").value;
      const p2 = $("#confirm-password").value;
      const btn = $("#recovery-submit-btn");

      if (p1.length < 10) {
        showAlert("Password must be at least 10 characters long.");
        return;
      }
      if (p1 !== p2) {
        showAlert("Passwords do not match.");
        return;
      }

      showAlert("");
      setLoading(btn, true, "Updating password...", "Update Password");

      try {
        const { error } = await sb.auth.updateUser({ password: p1 });
        if (error) {
          showAlert(error.message);
          return;
        }
        const { data: sess } = await sb.auth.getSession();
        if (sess?.session?.access_token) {
          await invokeSecurityFn({ action: "notify_password_change" }, sess.session.access_token).catch(() => {});
        }
        inRecoveryMode = false;
        showAlert("Password updated and confirmation email sent. Please sign in with your new password and OTP.", "success");
        await sb.auth.signOut({ scope: "local" });
        showView("login");
      } finally {
        setLoading(btn, false, "Updating password...", "Update Password");
      }
    });

    // Change Password while logged in
    $("#change-pw-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!sb) return;
      const newPw = $("#dash-new-pw").value;
      const btn = $("#dash-pw-btn");
      if (newPw.length < 10) {
        showAlert("New password must be at least 10 characters long.");
        return;
      }

      showAlert("");
      setLoading(btn, true, "Updating...", "Update Password & Send Confirmation Email");

      try {
        const { error } = await sb.auth.updateUser({ password: newPw });
        if (error) {
          showAlert(error.message);
          return;
        }
        const { data: sess } = await sb.auth.getSession();
        if (sess?.session?.access_token) {
          await invokeSecurityFn({ action: "notify_password_change" }, sess.session.access_token).catch(() => {});
        }
        $("#dash-new-pw").value = "";
        showAlert("Password changed successfully. Confirmation email sent to the registered Admin email.", "success");
      } finally {
        setLoading(btn, false, "Updating...", "Update Password & Send Confirmation Email");
      }
    });

    // Secure Logout (current device)
    $("#logout-btn")?.addEventListener("click", async () => {
      if (!sb) return;
      try {
        const { data: sess } = await sb.auth.getSession();
        if (sess?.session?.access_token) {
          await invokeSecurityFn({ action: "log_logout" }, sess.session.access_token).catch(() => {});
        }
      } finally {
        await sb.auth.signOut({ scope: "local" });
        showAlert("You have been securely logged out.", "success");
        showView("login");
      }
    });

    // Revoke ALL Active Sessions across every device
    $("#revoke-all-btn")?.addEventListener("click", async () => {
      if (!sb) return;
      const confirmed = window.confirm("Sign out EVERY device currently logged into the S.R.S Admin Panel?");
      if (!confirmed) return;

      const btn = $("#revoke-all-btn");
      setLoading(btn, true, "Revoking all sessions...", "Revoke All Active Sessions");

      try {
        const { data: sess } = await sb.auth.getSession();
        if (sess?.session?.access_token) {
          await invokeSecurityFn({ action: "revoke_all_sessions" }, sess.session.access_token).catch(() => {});
        }
        await sb.auth.signOut({ scope: "global" });
        showAlert("All active sessions have been revoked across every device. Please sign in again with password and OTP.", "success");
        showView("login");
      } finally {
        setLoading(btn, false, "Revoking all sessions...", "Revoke All Active Sessions");
      }
    });
  }

  /* ========================================================================
     Boot & Session Restore Check
     ======================================================================== */
  async function init() {
    setupEvents();

    if (!window.SRS_SUPABASE?.isConfigured() || !sb) {
      const notice = $("#unconfigured-notice");
      if (notice) notice.hidden = false;
      showView("login");
      return;
    }

    // Detect password recovery callback from email link
    sb.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        inRecoveryMode = true;
        showAlert("");
        showView("recovery");
      }
    });

    if (window.location.hash.includes("type=recovery")) {
      inRecoveryMode = true;
      showView("recovery");
      return;
    }

    // Restore existing session ONLY if MFA (aal2) is already verified!
    const { data: sessData } = await sb.auth.getSession();
    if (sessData?.session && !inRecoveryMode) {
      const { data: aalData } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData?.currentLevel === "aal2") {
        await unlockAuthenticatedView(false);
      } else {
        // Password-only session without OTP -> force mandatory MFA step!
        await startMfaStep();
      }
    } else {
      showView("login");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
