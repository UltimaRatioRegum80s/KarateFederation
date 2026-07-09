/**
 * Central admin session helper.
 *
 * Previously the admin password was hardcoded in seven different client files
 * and compared locally in the browser. Now the password is verified
 * server-side via POST /api/admin/login and kept only for the duration of the
 * browser session (sessionStorage), then attached to admin API calls as the
 * X-Admin-Password header.
 */

const STORAGE_KEY = "nkf_admin_session";

export function getAdminPassword(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearAdminSession(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Headers to attach to admin API requests. */
export function adminHeaders(): Record<string, string> {
  const pw = getAdminPassword();
  return pw ? { "X-Admin-Password": pw } : {};
}

/** Verify the password against the server; stores it for the session when valid. */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      sessionStorage.setItem(STORAGE_KEY, password);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Open a protected uploaded document (birth certificate, passport, indemnity
 * form) in a new tab. Files live behind admin auth, so a plain <a href> would
 * 404 — instead we fetch with credentials and open a blob URL.
 * Accepts the stored path (e.g. "uploads/athletes/abc123" or "/uploads/indemnity/def").
 */
export async function openAdminFile(storedPath: string): Promise<void> {
  const clean = storedPath.replace(/^\/+/, ""); // strip leading slashes
  const parts = clean.split("/"); // ["uploads", folder, name]
  const folder = parts[1];
  const name = parts[2];
  if (!folder || !name) {
    alert("Invalid document reference");
    return;
  }
  const res = await fetch(`/api/admin/files/${folder}/${name}`, {
    headers: adminHeaders(),
  });
  if (!res.ok) {
    alert("Could not open document (are you still in admin mode?)");
    return;
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  // Revoke after a minute — the new tab will have loaded the blob by then
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
