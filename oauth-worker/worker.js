/**
 * Optional Cloudflare Worker for GitHub OAuth ("Sign in with GitHub" in /admin/).
 * Deploy free on Cloudflare Workers (https://workers.cloudflare.com) and set:
 *   - Secret: GITHUB_CLIENT_ID
 *   - Secret: GITHUB_CLIENT_SECRET
 *   - Env var: ALLOWED_ORIGIN (e.g. "https://jasraj00100.github.io")
 *   - Env var: ALLOWED_GITHUB_LOGIN (e.g. "jasraj00100")
 * Then set VITE_OAUTH_WORKER_URL in your GitHub Actions / .env to this Worker's URL.
 */

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = env.ALLOWED_ORIGIN || '*';
    const corsHeaders = {
      'Access-Control-Allow-Origin': allowedOrigin === '*' ? '*' : origin === allowedOrigin ? origin : allowedOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders });
    }

    try {
      const { code, redirect_uri } = await request.json();
      if (!code) {
        return Response.json({ error: 'Missing OAuth code' }, { status: 400, headers: corsHeaders });
      }

      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri,
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenData.access_token) {
        return Response.json(
          { error: tokenData.error_description || 'OAuth token exchange failed' },
          { status: 401, headers: corsHeaders },
        );
      }

      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'jasraj-portfolio-admin',
        },
      });
      const user = await userRes.json();

      if (env.ALLOWED_GITHUB_LOGIN && user.login?.toLowerCase() !== env.ALLOWED_GITHUB_LOGIN.toLowerCase()) {
        return Response.json({ error: 'Unauthorized GitHub account' }, { status: 403, headers: corsHeaders });
      }

      return Response.json({ access_token: tokenData.access_token, user }, { status: 200, headers: corsHeaders });
    } catch (err) {
      return Response.json({ error: err.message || 'OAuth error' }, { status: 500, headers: corsHeaders });
    }
  },
};
