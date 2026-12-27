import { credentials, readCookie, scriptSafe, STATE_COOKIE, stateCookie } from "@/lib/decap-oauth";

/**
 * Step two: GitHub sends the editor back here with a one-time code. Check the
 * state, trade the code for a token, and hand the token to the CMS window that
 * opened this one, using the handshake Decap expects:
 *
 *   this window  ->  "authorizing:github"
 *   the CMS      ->  any message (it is ready)
 *   this window  ->  "authorization:github:success:{token,provider}"
 *
 * The token is only ever posted to this site's own origin.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const keys = credentials();
  const clear = stateCookie("", 0, url.protocol === "https:");

  const finish = (payload: { token: string } | { error: string }, status: number) => {
    const ok = "token" in payload;
    const message = ok
      ? `authorization:github:success:${JSON.stringify({ token: payload.token, provider: "github" })}`
      : `authorization:github:error:${JSON.stringify({ message: payload.error })}`;
    const html = `<!doctype html><meta charset="utf-8"><title>Signing in</title>
<p style="font:16px system-ui;padding:2rem">${ok ? "Signed in. You can close this window." : "Sign-in failed. You can close this window."}</p>
<script>
(function () {
  var origin = ${scriptSafe(url.origin)};
  var message = ${scriptSafe(message)};
  if (!window.opener) return;
  window.addEventListener("message", function (event) {
    if (event.origin !== origin) return;
    window.opener.postMessage(message, origin);
  });
  window.opener.postMessage("authorizing:github", origin);
})();
</script>`;
    return new Response(html, {
      status,
      headers: { "Content-Type": "text/html; charset=utf-8", "Set-Cookie": clear, "Cache-Control": "no-store" },
    });
  };

  if (!keys) return finish({ error: "The CMS login is not set up on the server." }, 500);

  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  const expected = readCookie(request.headers.get("cookie"), STATE_COOKIE);
  if (!state || !expected || state !== expected) {
    return finish({ error: "The sign-in did not start from this browser. Close this window and try again." }, 400);
  }
  if (!code) {
    return finish({ error: url.searchParams.get("error_description") ?? "GitHub did not return a code." }, 400);
  }

  try {
    const response = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: keys.id,
        client_secret: keys.secret,
        code,
        redirect_uri: `${url.origin}/api/decap/callback`,
      }),
      cache: "no-store",
    });
    const data = (await response.json()) as { access_token?: string; error_description?: string };
    if (!data.access_token) return finish({ error: data.error_description ?? "GitHub refused the sign-in." }, 401);
    return finish({ token: data.access_token }, 200);
  } catch {
    return finish({ error: "Could not reach GitHub. Try again in a moment." }, 502);
  }
}
