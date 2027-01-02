import { credentials, SCOPE, stateCookie } from "@/lib/decap-oauth";

/**
 * Step one of the CMS login: send the editor to GitHub, carrying a random
 * `state` that is also set as a cookie, so the callback can tell the return
 * trip is the one this browser started.
 */
export async function GET(request: Request) {
  const keys = credentials();
  if (!keys) {
    return new Response("The CMS login is not set up: DECAP_GITHUB_CLIENT_ID and DECAP_GITHUB_CLIENT_SECRET are missing.", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const url = new URL(request.url);
  const state = crypto.randomUUID();
  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", keys.id);
  authorize.searchParams.set("redirect_uri", `${url.origin}/api/decap/callback`);
  authorize.searchParams.set("scope", SCOPE);
  authorize.searchParams.set("state", state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorize.toString(),
      "Set-Cookie": stateCookie(state, 600, url.protocol === "https:"),
      "Cache-Control": "no-store",
    },
  });
}
