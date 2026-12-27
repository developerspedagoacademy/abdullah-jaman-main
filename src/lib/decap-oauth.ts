/**
 * Shared by the two routes that log an editor in to the CMS at /admin.
 *
 * Decap needs a small server to trade GitHub's one-time code for an access
 * token, because the app's secret cannot live in the browser. These routes are
 * that server. Set DECAP_GITHUB_CLIENT_ID and DECAP_GITHUB_CLIENT_SECRET in
 * the host's environment; see docs/cms.md.
 */
export const STATE_COOKIE = "decap_oauth_state";

/** The `repo` scope is needed for a private repository; it also covers a public one. */
export const SCOPE = "repo";

export function credentials(): { id: string; secret: string } | null {
  const id = process.env.DECAP_GITHUB_CLIENT_ID;
  const secret = process.env.DECAP_GITHUB_CLIENT_SECRET;
  return id && secret ? { id, secret } : null;
}

/** Cookie attributes: invisible to scripts, sent only back to these routes. */
export function stateCookie(value: string, maxAge: number, secure: boolean): string {
  return [
    `${STATE_COOKIE}=${value}`,
    "Path=/api/decap",
    `Max-Age=${maxAge}`,
    "HttpOnly",
    "SameSite=Lax",
    secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export function readCookie(header: string | null, name: string): string | null {
  for (const part of (header ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

/** JSON that is safe inside an inline <script>: no `</script>`, no line separators. */
export function scriptSafe(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(String.fromCharCode(0x2028), "\\u2028")
    .replaceAll(String.fromCharCode(0x2029), "\\u2029");
}
