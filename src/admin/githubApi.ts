import type { PortfolioData } from '../types/portfolio';
import type { PendingFileOp } from './types';

const GH_API = 'https://api.github.com';

async function ghFetch<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    let msg = `GitHub API error (${res.status})`;
    try {
      const err = (await res.json()) as { message?: string };
      if (err.message) msg = err.message;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export async function verifyGitHubAccess(token: string, owner: string, repo: string) {
  const user = await ghFetch<{ login: string; name?: string; avatar_url?: string }>(`${GH_API}/user`, token);
  const repository = await ghFetch<{ permissions?: { push?: boolean; admin?: boolean }; default_branch?: string }>(
    `${GH_API}/repos/${owner}/${repo}`,
    token,
  );

  if (!repository.permissions?.push && !repository.permissions?.admin) {
    throw new Error(`Account "${user.login}" does not have write (push) access to ${owner}/${repo}.`);
  }

  return {
    login: user.login,
    name: user.name,
    avatarUrl: user.avatar_url,
    branch: repository.default_branch || 'main',
  };
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function fetchPortfolioFromGitHub(token: string, owner: string, repo: string, branch: string): Promise<PortfolioData> {
  const file = await ghFetch<{ content: string }>(
    `${GH_API}/repos/${owner}/${repo}/contents/src/data/portfolio.json?ref=${encodeURIComponent(branch)}`,
    token,
  );
  const decoded = new TextDecoder().decode(Uint8Array.from(atob(file.content.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
  return JSON.parse(decoded) as PortfolioData;
}

export async function publishToGitHub(params: {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  portfolio: PortfolioData;
  pendingFiles: PendingFileOp[];
  commitMessage: string;
}): Promise<{ commitSha: string; commitUrl: string }> {
  const { token, owner, repo, branch, portfolio, pendingFiles, commitMessage } = params;
  const base = `${GH_API}/repos/${owner}/${repo}`;

  // 1. Get latest commit on branch
  const ref = await ghFetch<{ object: { sha: string } }>(`${base}/git/ref/heads/${encodeURIComponent(branch)}`, token);
  const latestCommitSha = ref.object.sha;
  const latestCommit = await ghFetch<{ tree: { sha: string } }>(`${base}/git/commits/${latestCommitSha}`, token);
  const baseTreeSha = latestCommit.tree.sha;

  // 2. Create blobs for portfolio.json and all uploaded files
  const treeEntries: { path: string; mode: '100644'; type: 'blob'; sha: string | null }[] = [];

  const jsonContent = JSON.stringify(portfolio, null, 2) + '\n';
  const jsonBlob = await ghFetch<{ sha: string }>(`${base}/git/blobs`, token, {
    method: 'POST',
    body: JSON.stringify({ content: utf8ToBase64(jsonContent), encoding: 'base64' }),
  });
  treeEntries.push({
    path: 'src/data/portfolio.json',
    mode: '100644',
    type: 'blob',
    sha: jsonBlob.sha,
  });

  for (const op of pendingFiles) {
    const cleanPath = op.repoPath.replace(/^\/+/, '');
    if (op.action === 'delete') {
      treeEntries.push({ path: cleanPath, mode: '100644', type: 'blob', sha: null });
    } else if (op.action === 'upload' && op.base64) {
      const blob = await ghFetch<{ sha: string }>(`${base}/git/blobs`, token, {
        method: 'POST',
        body: JSON.stringify({ content: op.base64, encoding: 'base64' }),
      });
      treeEntries.push({ path: cleanPath, mode: '100644', type: 'blob', sha: blob.sha });
    }
  }

  // 3. Create tree, commit, and update ref atomically
  const newTree = await ghFetch<{ sha: string }>(`${base}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeEntries }),
  });

  const newCommit = await ghFetch<{ sha: string; html_url: string }>(`${base}/git/commits`, token, {
    method: 'POST',
    body: JSON.stringify({
      message: commitMessage || 'Update portfolio content via Admin Dashboard',
      tree: newTree.sha,
      parents: [latestCommitSha],
    }),
  });

  await ghFetch(`${base}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    body: JSON.stringify({ sha: newCommit.sha }),
  });

  return {
    commitSha: newCommit.sha,
    commitUrl: newCommit.html_url,
  };
}

export async function getWorkflowRunForCommit(token: string, owner: string, repo: string, commitSha: string) {
  const data = await ghFetch<{
    workflow_runs: { id: number; status: string; conclusion: string | null; html_url: string }[];
  }>(`${GH_API}/repos/${owner}/${repo}/actions/runs?head_sha=${encodeURIComponent(commitSha)}&per_page=1`, token);
  return data.workflow_runs?.[0] ?? null;
}
