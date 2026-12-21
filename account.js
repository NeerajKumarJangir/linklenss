const ACCOUNT_HISTORY_KEY = window.LINKLENS_HISTORY_KEY;
const SYNC_PREFERENCE_KEY = "linklens_sync_history";
const LOCAL_PROFILE_KEY = "linklens_local_profile";
const MAX_HISTORY_ITEMS = 15;
const ACCOUNT_SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const accountStatus = document.getElementById("account-status");
const accountDescription = document.getElementById("account-description");
const accountMessage = document.getElementById("account-message");
const accountControls = document.getElementById("account-controls");
const syncOption = document.getElementById("account-sync-option");
const authForm = document.getElementById("account-auth-form");
const profile = document.getElementById("account-profile");
const recoveryForm = document.getElementById("account-recovery-form");
const syncCheckbox = document.getElementById("account-sync-history");
const localProfileSection = document.getElementById("local-profile");
const localProfileForm = document.getElementById("local-profile-form");
const localProfileNameInput = document.getElementById("local-profile-name");
const localProfileSummary = document.getElementById("local-profile-summary");
const localProfileDisplayName = document.getElementById("local-profile-display-name");
const localProfileHistoryCount = document.getElementById("local-profile-history-count");
const localProfileMessage = document.getElementById("local-profile-message");
const localProfileCancelButton = document.getElementById("local-profile-cancel");
const nameRow = document.getElementById("account-name-row");
const modeToggle = document.getElementById("account-mode-toggle");
const resetButton = document.getElementById("account-reset");
const submitButton = document.getElementById("account-submit");

let supabase = null;
let currentUser = null;
let authMode = "signin";
let historySyncRunning = false;
let localProfileName = null;

function setAccountStatus(message, isError) {
  accountStatus.textContent = message;
  accountStatus.classList.toggle("is-error", Boolean(isError));
}

function setAccountMessage(message, isError) {
  accountMessage.textContent = message;
  accountMessage.classList.toggle("is-error", Boolean(isError));
}

function updateLocalHistoryCount() {
  try {
    const history = JSON.parse(localStorage.getItem(ACCOUNT_HISTORY_KEY) || "[]");
    if (!Array.isArray(history)) throw new Error("Recent history has an unexpected format.");
    localProfileHistoryCount.textContent = `${history.length} recent link check${history.length === 1 ? "" : "s"} stored in this browser.`;
  } catch (error) {
    console.error("LinkLens could not read local history for the profile.", error);
    localProfileHistoryCount.textContent = "Recent link check count is unavailable.";
  }
}

function renderLocalProfile(displayName) {
  localProfileName = displayName;
  const hasProfile = Boolean(displayName);
  localProfileForm.hidden = hasProfile;
  localProfileSummary.classList.toggle("hidden", !hasProfile);
  localProfileCancelButton.hidden = true;

  if (hasProfile) {
    localProfileDisplayName.textContent = displayName;
    updateLocalHistoryCount();
  } else {
    localProfileNameInput.value = "";
  }
}

function initializeLocalProfile(statusMessage, isError) {
  accountDescription.textContent =
    "Create a local profile name in this browser. This is not a secure sign-in and will not sync to other devices. Files are never uploaded.";
  accountControls.hidden = true;
  syncOption.hidden = true;
  localProfileSection.hidden = false;

  try {
    const storedProfile = localStorage.getItem(LOCAL_PROFILE_KEY);
    let displayName = null;
    if (storedProfile) {
      const parsedProfile = JSON.parse(storedProfile);
      if (!parsedProfile || typeof parsedProfile.displayName !== "string") {
        throw new Error("The saved local profile has an unexpected format.");
      }
      displayName = parsedProfile.displayName.trim();
    }
    renderLocalProfile(displayName);
    setAccountStatus(
      statusMessage || "Local profile mode. Your profile and recent checks stay in this browser.",
      Boolean(isError)
    );
  } catch (error) {
    console.error("LinkLens could not load the local profile.", error);
    renderLocalProfile(null);
    setAccountStatus("Could not read the saved local profile. You can try saving a new one.", true);
  }
}

function setAuthMode(mode) {
  authMode = mode;
  nameRow.hidden = mode !== "signup";
  modeToggle.textContent = mode === "signup" ? "Already have an account? Sign in" : "Create an account";
  submitButton.textContent = mode === "signup" ? "Create account" : "Sign in";
  document.getElementById("account-password").autocomplete = mode === "signup" ? "new-password" : "current-password";
  setAccountMessage("");
}

function normalizeHistoryItem(item, fallbackTime) {
  if (
    !item ||
    typeof item.url !== "string" ||
    !item.url ||
    typeof item.domain !== "string" ||
    !Number.isInteger(Number(item.score)) ||
    !["safe", "warn", "danger"].includes(item.level) ||
    typeof item.verdict !== "string"
  ) {
    return null;
  }

  const parsedTime = Date.parse(item.checked_at);
  return {
    url: item.url,
    domain: item.domain,
    score: Math.max(0, Math.min(100, Number(item.score))),
    level: item.level,
    verdict: item.verdict,
    checked_at: Number.isFinite(parsedTime) ? new Date(parsedTime).toISOString() : fallbackTime
  };
}

function mergeHistory(localItems, cloudItems) {
  const now = Date.now();
  const combined = [
    ...localItems.map((item, index) => normalizeHistoryItem(item, new Date(now - index).toISOString())),
    ...cloudItems.map((item, index) => normalizeHistoryItem(item, new Date(now - localItems.length - index).toISOString()))
  ].filter(Boolean);

  combined.sort((a, b) => Date.parse(b.checked_at) - Date.parse(a.checked_at));
  const seen = new Set();
  return combined.filter((item) => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  }).slice(0, MAX_HISTORY_ITEMS);
}

function saveLocalHistory(items) {
  localStorage.setItem(ACCOUNT_HISTORY_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("linklens:history-updated"));
}

function toCloudRows(items, userId) {
  return items.map((item) => ({
    user_id: userId,
    url: item.url,
    domain: item.domain,
    score: item.score,
    level: item.level,
    verdict: item.verdict,
    checked_at: item.checked_at
  }));
}

async function pruneCloudHistory(userId) {
  while (true) {
    const { data, error } = await supabase
      .from("link_history")
      .select("url")
      .eq("user_id", userId)
      .order("checked_at", { ascending: false })
      .range(MAX_HISTORY_ITEMS, MAX_HISTORY_ITEMS + 499);
    if (error) throw error;
    if (!data || !data.length) return;

    const { error: deleteError } = await supabase
      .from("link_history")
      .delete()
      .eq("user_id", userId)
      .in("url", data.map((item) => item.url));
    if (deleteError) throw deleteError;
    if (data.length < 500) return;
  }
}

async function syncHistoryWithCloud(user) {
  if (!user || !syncCheckbox.checked || historySyncRunning) return;
  historySyncRunning = true;
  setAccountStatus("Syncing your recent link checks…", false);

  try {
    const localItems = JSON.parse(localStorage.getItem(ACCOUNT_HISTORY_KEY) || "[]");
    if (!Array.isArray(localItems)) throw new Error("Local history has an unexpected format.");

    const { data: cloudItems, error } = await supabase
      .from("link_history")
      .select("url, domain, score, level, verdict, checked_at")
      .eq("user_id", user.id)
      .order("checked_at", { ascending: false })
      .limit(1000);
    if (error) throw error;

    const merged = mergeHistory(localItems, cloudItems || []);
    saveLocalHistory(merged);
    if (merged.length) {
      const { error: upsertError } = await supabase
        .from("link_history")
        .upsert(toCloudRows(merged, user.id), { onConflict: "user_id,url" });
      if (upsertError) throw upsertError;
    }
    await pruneCloudHistory(user.id);
    setAccountStatus("History sync is on. Your latest link checks are synced to this account.", false);
  } catch (error) {
    console.error("LinkLens history sync failed.", error);
    setAccountStatus("Could not sync history. Your local checks remain available; review the account setup and try again.", true);
  } finally {
    historySyncRunning = false;
  }
}

async function saveCloudHistoryItem(item) {
  if (!currentUser || !syncCheckbox.checked) return;
  try {
    const normalized = normalizeHistoryItem(item, new Date().toISOString());
    if (!normalized) throw new Error("The new history item is invalid.");
    const { error } = await supabase
      .from("link_history")
      .upsert(toCloudRows([normalized], currentUser.id), { onConflict: "user_id,url" });
    if (error) throw error;
    await pruneCloudHistory(currentUser.id);
    setAccountStatus("The latest link check was synced to your account.", false);
  } catch (error) {
    console.error("LinkLens could not sync a history item.", error);
    setAccountStatus("The link was checked locally, but its history could not be synced.", true);
  }
}

async function clearCloudHistory() {
  if (!currentUser) return;
  try {
    const { error } = await supabase.from("link_history").delete().eq("user_id", currentUser.id);
    if (error) throw error;
    setAccountStatus("Local and synced link history cleared for this account.", false);
  } catch (error) {
    console.error("LinkLens could not clear cloud history.", error);
    setAccountStatus("Local history was cleared, but synced history could not be removed.", true);
  }
}

async function updateAccountView(session, eventName) {
  const user = session ? session.user : null;
  const nextUserId = user ? user.id : null;
  const userChanged = currentUser?.id !== nextUserId;
  currentUser = user;

  if (eventName === "PASSWORD_RECOVERY") {
    authForm.classList.add("hidden");
    profile.classList.add("hidden");
    recoveryForm.classList.remove("hidden");
    setAccountMessage("Choose a new password for your account.");
    return;
  }

  recoveryForm.classList.add("hidden");
  if (user) {
    authForm.classList.add("hidden");
    profile.classList.remove("hidden");
    document.getElementById("account-profile-email").textContent = user.email || "";
    document.getElementById("account-profile-name").value = user.user_metadata?.display_name || "";
    setAccountMessage("");
    if (syncCheckbox.checked && userChanged) {
      await syncHistoryWithCloud(user);
    } else if (!syncCheckbox.checked) {
      setAccountStatus("Signed in. Link history remains on this device while sync is off.", false);
    } else if (userChanged) {
      setAccountStatus("Signed in. Enable history sync if you want recent link checks saved to your account.", false);
    }
  } else {
    authForm.classList.remove("hidden");
    profile.classList.add("hidden");
    setAccountStatus("Signed out. Recent checks stay in this browser unless you enable account sync.", false);
  }
}

function showOperationError(message, error) {
  console.error(message, error);
  setAccountMessage(error.message || message, true);
}

async function initializeAccount() {
  const config = window.LINKLENS_SUPABASE_CONFIG || {};
  const configured = typeof config.url === "string" &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(config.url) &&
    typeof config.publishableKey === "string" &&
    config.publishableKey.length > 20;

  if (!configured) {
    initializeLocalProfile();
    return;
  }
  const isSecureOrigin = window.location.protocol === "https:" ||
    ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
  if (!isSecureOrigin) {
    initializeLocalProfile("Cloud sign-in needs HTTPS or localhost. You can still use a local profile on this device.", true);
    return;
  }

  try {
    accountDescription.textContent =
      "Sign in to manage your profile and optionally sync recent link checks across devices. Files are never uploaded.";
    const { createClient } = await import(ACCOUNT_SDK_URL);
    supabase = createClient(config.url, config.publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });

    const { data: sessionData, error } = await supabase.auth.getSession();
    if (error) throw error;

    supabase.auth.onAuthStateChange((eventName, session) => {
      window.setTimeout(() => {
        updateAccountView(session, eventName).catch((viewError) => {
          console.error("LinkLens could not update account status.", viewError);
          setAccountStatus("Could not load the account state. Refresh and try again.", true);
        });
      }, 0);
    });

    localProfileSection.hidden = true;
    syncOption.hidden = false;
    accountControls.hidden = false;
    accountControls.disabled = false;
    syncCheckbox.disabled = false;
    syncCheckbox.checked = localStorage.getItem(SYNC_PREFERENCE_KEY) === "true";
    await updateAccountView(sessionData.session, "INITIAL_SESSION");
  } catch (error) {
    console.error("LinkLens account initialization failed.", error);
    initializeLocalProfile("Cloud sign-in could not connect. A local profile is available on this device; check the Supabase configuration and connection to enable accounts.", true);
  }
}

setAuthMode("signin");

localProfileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const displayName = localProfileNameInput.value.trim();
  if (!displayName) {
    localProfileMessage.textContent = "Enter a display name.";
    localProfileMessage.classList.add("is-error");
    localProfileNameInput.focus();
    return;
  }

  try {
    localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify({ displayName }));
    renderLocalProfile(displayName);
    localProfileMessage.textContent = "Local profile saved in this browser.";
    localProfileMessage.classList.remove("is-error");
  } catch (error) {
    console.error("LinkLens could not save the local profile.", error);
    localProfileMessage.textContent = "Could not save the profile in this browser.";
    localProfileMessage.classList.add("is-error");
  }
});

document.getElementById("local-profile-edit").addEventListener("click", () => {
  localProfileForm.hidden = false;
  localProfileNameInput.value = localProfileName || "";
  localProfileCancelButton.hidden = false;
  localProfileNameInput.focus();
});

localProfileCancelButton.addEventListener("click", () => {
  renderLocalProfile(localProfileName);
  localProfileMessage.textContent = "";
  localProfileMessage.classList.remove("is-error");
});

document.getElementById("local-profile-remove").addEventListener("click", () => {
  try {
    localStorage.removeItem(LOCAL_PROFILE_KEY);
    renderLocalProfile(null);
    localProfileMessage.textContent = "Local profile removed. Recent link history is unchanged.";
    localProfileMessage.classList.remove("is-error");
  } catch (error) {
    console.error("LinkLens could not remove the local profile.", error);
    localProfileMessage.textContent = "Could not remove the profile from this browser.";
    localProfileMessage.classList.add("is-error");
  }
});

modeToggle.addEventListener("click", () => {
  setAuthMode(authMode === "signin" ? "signup" : "signin");
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const emailInput = document.getElementById("account-email");
  const passwordInput = document.getElementById("account-password");
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!emailInput.checkValidity()) {
    setAccountMessage("Enter a valid email address.", true);
    return;
  }
  if (password.length < 8) {
    setAccountMessage("Use a password with at least 8 characters.", true);
    return;
  }

  submitButton.disabled = true;
  try {
    if (authMode === "signup") {
      const displayName = document.getElementById("account-name").value.trim();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo: window.location.origin + window.location.pathname
        }
      });
      if (error) throw error;
      setAccountMessage(
        data.session ? "Account created and signed in." : "Account created. Check your email to confirm it before signing in.",
        false
      );
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setAccountMessage("Signed in.", false);
    }
  } catch (error) {
    showOperationError("LinkLens account sign-in failed.", error);
  } finally {
    submitButton.disabled = false;
  }
});

resetButton.addEventListener("click", async () => {
  const emailInput = document.getElementById("account-email");
  const email = emailInput.value.trim();
  if (!emailInput.checkValidity()) {
    setAccountMessage("Enter your account email first.", true);
    return;
  }
  try {
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
    setAccountMessage("If an account exists for that address, password reset instructions will arrive by email.", false);
  } catch (error) {
    showOperationError("LinkLens could not request a password reset.", error);
  }
});

document.getElementById("account-profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const displayName = document.getElementById("account-profile-name").value.trim();
  try {
    const { error } = await supabase.auth.updateUser({ data: { display_name: displayName } });
    if (error) throw error;
    setAccountMessage("Profile saved.", false);
  } catch (error) {
    showOperationError("LinkLens could not save the profile.", error);
  }
});

recoveryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("account-new-password").value;
  if (password.length < 8) {
    setAccountMessage("Use a password with at least 8 characters.", true);
    return;
  }
  try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    recoveryForm.classList.add("hidden");
    authForm.classList.remove("hidden");
    profile.classList.add("hidden");
    setAuthMode("signin");
    setAccountMessage("Password updated. Sign in with your new password.", false);
    await supabase.auth.signOut();
  } catch (error) {
    showOperationError("LinkLens could not update the password.", error);
  }
});

document.getElementById("account-signout").addEventListener("click", async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    showOperationError("LinkLens could not sign out.", error);
  }
});

syncCheckbox.addEventListener("change", () => {
  try {
    localStorage.setItem(SYNC_PREFERENCE_KEY, String(syncCheckbox.checked));
  } catch (error) {
    console.error("LinkLens could not save the history sync preference.", error);
    setAccountStatus("Could not save the sync preference in this browser.", true);
    syncCheckbox.checked = !syncCheckbox.checked;
    return;
  }
  if (!currentUser) {
    setAccountStatus(
      syncCheckbox.checked
        ? "History sync will start after you sign in."
        : "History sync is off; checks remain in this browser.",
      false
    );
    return;
  }
  if (syncCheckbox.checked) {
    syncHistoryWithCloud(currentUser);
  } else {
    setAccountStatus("History sync is off. Previously synced checks remain until you clear history while signed in.", false);
  }
});

window.addEventListener("linklens:history-saved", (event) => {
  if (localProfileName && !localProfileSection.hidden) updateLocalHistoryCount();
  saveCloudHistoryItem(event.detail);
});

window.addEventListener("linklens:history-updated", () => {
  if (localProfileName && !localProfileSection.hidden) updateLocalHistoryCount();
});

window.addEventListener("linklens:history-cleared", () => {
  if (localProfileName && !localProfileSection.hidden) updateLocalHistoryCount();
  clearCloudHistory();
});

initializeAccount().catch((error) => {
  console.error("LinkLens account setup failed.", error);
  setAccountStatus("Account setup failed. Check the configuration and refresh the page.", true);
});
