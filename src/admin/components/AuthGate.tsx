import { useEffect, useState, type FormEvent } from 'react';
import { verifyGitHubAccess } from '../githubApi';
import type { AdminSession } from '../types';

const OAUTH_WORKER_URL = import.meta.env.VITE_OAUTH_WORKER_URL || '';
const OAUTH_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID || '';

export function AuthGate({
  defaultOwner,
  defaultRepo,
  onAuthenticated,
}: {
  defaultOwner: string;
  defaultRepo: string;
  onAuthenticated: (session: AdminSession) => void;
}) {
  const [owner, setOwner] = useState(defaultOwner);
  const [repo, setRepo] = useState(defaultRepo);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localDevAvailable, setLocalDevAvailable] = useState(false);

  // Check if local dev CMS middleware is running (only in `vite` dev mode)
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    fetch('/api/local-cms/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) setLocalDevAvailable(true);
      })
      .catch(() => {});
  }, []);

  // Handle GitHub OAuth callback (?code=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (!code || !OAUTH_WORKER_URL) return;

    setLoading(true);
    setError(null);
    const cleanUrl = window.location.origin + window.location.pathname;
    fetch(OAUTH_WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, redirect_uri: cleanUrl }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.access_token) {
          throw new Error(data.error || 'OAuth authentication failed');
        }
        const info = await verifyGitHubAccess(data.access_token, owner, repo);
        window.history.replaceState({}, '', cleanUrl);
        onAuthenticated({
          mode: 'github-oauth',
          token: data.access_token,
          login: info.login,
          name: info.name,
          avatarUrl: info.avatarUrl,
          owner,
          repo,
          branch: info.branch,
        });
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'OAuth login failed'))
      .finally(() => setLoading(false));
  }, [owner, repo, onAuthenticated]);

  const handlePatSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('Please enter your GitHub Fine-Grained Personal Access Token.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const info = await verifyGitHubAccess(token.trim(), owner.trim(), repo.trim());
      onAuthenticated({
        mode: 'github-pat',
        token: token.trim(),
        login: info.login,
        name: info.name,
        avatarUrl: info.avatarUrl,
        owner: owner.trim(),
        repo: repo.trim(),
        branch: info.branch,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const startOAuth = () => {
    if (!OAUTH_CLIENT_ID || !OAUTH_WORKER_URL) return;
    const redirectUri = window.location.origin + window.location.pathname;
    const url = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(OAUTH_CLIENT_ID)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=repo`;
    window.location.href = url;
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a101f] px-4 py-12 text-[#e9eefb]">
      <div className="w-full max-w-md rounded-2xl border border-[#243456] bg-[#111a2e] p-7 shadow-2xl">
        <div className="mb-6">
          <span className="inline-block rounded-full border border-[#2b3b5e] bg-[#17223a] px-3 py-1 text-xs font-medium text-[#7db2ff]">
            Portfolio Admin
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight">Sign in to manage portfolio</h1>
          <p className="mt-1.5 text-sm text-[#a5b1cd]">
            Only the repository owner or authorized collaborators can edit and publish changes.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {OAUTH_CLIENT_ID && OAUTH_WORKER_URL && (
          <div className="mb-6">
            <button
              type="button"
              onClick={startOAuth}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#e9eefb] px-4 py-3 text-sm font-semibold text-[#0c1425] transition hover:bg-white disabled:opacity-50"
            >
              Sign in with GitHub
            </button>
            <div className="my-5 flex items-center gap-3 text-xs text-[#a5b1cd]">
              <span className="h-px flex-1 bg-[#243456]" />
              <span>or use a Fine-Grained Token</span>
              <span className="h-px flex-1 bg-[#243456]" />
            </div>
          </div>
        )}

        <form onSubmit={handlePatSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="gh-owner" className="block text-xs font-medium text-[#a5b1cd]">
                GitHub Owner
              </label>
              <input
                id="gh-owner"
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="gh-repo" className="block text-xs font-medium text-[#a5b1cd]">
                Repository
              </label>
              <input
                id="gh-repo"
                type="text"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="gh-token" className="block text-xs font-medium text-[#a5b1cd]">
              GitHub Fine-Grained Personal Access Token
            </label>
            <input
              id="gh-token"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="github_pat_..."
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2.5 text-sm text-[#e9eefb] placeholder:text-[#5c6b8c] focus:border-[#7db2ff] focus:outline-none"
            />
            <p className="mt-1.5 text-xs leading-relaxed text-[#a5b1cd]">
              Scope to <code className="text-[#e9eefb]">{owner}/{repo}</code> with{' '}
              <strong className="font-medium text-[#e9eefb]">Contents: Read &amp; Write</strong> and{' '}
              <strong className="font-medium text-[#e9eefb]">Actions: Read</strong>. Held only in session memory.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#7db2ff] px-4 py-2.5 text-sm font-semibold text-[#0c1425] transition hover:bg-[#97c2ff] disabled:opacity-50"
          >
            {loading ? 'Verifying with GitHub…' : 'Sign in & Connect Repository'}
          </button>
        </form>

        {localDevAvailable && (
          <div className="mt-5 border-t border-[#243456] pt-4">
            <button
              type="button"
              onClick={() =>
                onAuthenticated({
                  mode: 'local-dev',
                  login: `${defaultOwner} (Local Dev)`,
                  owner: defaultOwner,
                  repo: defaultRepo,
                  branch: 'main',
                })
              }
              className="w-full rounded-lg border border-[#f2c811]/50 bg-[#f2c811]/10 px-4 py-2.5 text-sm font-medium text-[#f2c811] transition hover:bg-[#f2c811]/20"
            >
              Continue in Local Dev Mode (Save to Disk)
            </button>
          </div>
        )}

        <div className="mt-6 text-center">
          <a href="../" className="text-xs text-[#a5b1cd] underline decoration-[#2b3b5e] underline-offset-4 hover:text-[#e9eefb]">
            ← Back to public portfolio
          </a>
        </div>
      </div>
    </div>
  );
}
