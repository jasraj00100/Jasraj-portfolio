import { useState } from 'react';
import type { AdminSession, PendingFileOp, PublishStatus } from '../types';
import { formatBytes } from '../fileValidation';

export function PublishModal({
  session,
  modifiedSections,
  pendingFiles,
  status,
  error,
  commitUrl,
  deployRunUrl,
  onPublish,
  onClose,
}: {
  session: AdminSession;
  modifiedSections: string[];
  pendingFiles: PendingFileOp[];
  status: PublishStatus;
  error: string | null;
  commitUrl: string | null;
  deployRunUrl: string | null;
  onPublish: (commitMessage: string) => void;
  onClose: () => void;
}) {
  const [message, setMessage] = useState(
    modifiedSections.length > 0
      ? `Update portfolio: ${modifiedSections.slice(0, 3).join(', ')}`
      : 'Update portfolio content via Admin Dashboard',
  );

  const isPublishing = status === 'publishing';
  const isPublished = status === 'published';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-[#2b3b5e] bg-[#111a2e] p-6 shadow-2xl">
        <h3 className="font-display text-xl font-semibold">
          {isPublished ? 'Changes Published' : 'Review & Publish Changes'}
        </h3>
        <p className="mt-1 text-xs text-[#a5b1cd]">
          Target: <code className="text-[#e9eefb]">{session.owner}/{session.repo}</code> ({session.branch})
          {session.mode === 'local-dev' ? ' · Local Dev Disk' : ' · GitHub Pages Auto-Deploy'}
        </p>

        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-[#243456] bg-[#0c1425] p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#a5b1cd]">Modified Sections</h4>
            {modifiedSections.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {modifiedSections.map((s) => (
                  <li key={s} className="rounded-full border border-[#7db2ff]/40 bg-[#7db2ff]/10 px-2.5 py-0.5 text-xs text-[#7db2ff]">
                    {s}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1.5 text-xs text-[#a5b1cd]">No content changes detected since last published snapshot.</p>
            )}

            {pendingFiles.length > 0 && (
              <div className="mt-4 border-t border-[#243456] pt-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#a5b1cd]">Pending Asset Operations</h4>
                <ul className="mt-2 space-y-1 text-xs">
                  {pendingFiles.map((f) => (
                    <li key={f.repoPath} className="flex items-center justify-between text-[#e9eefb]">
                      <span>
                        <span className={f.action === 'delete' ? 'text-red-400' : 'text-emerald-400'}>
                          [{f.action.toUpperCase()}]
                        </span>{' '}
                        {f.repoPath}
                      </span>
                      {f.size ? <span className="text-[#a5b1cd]">{formatBytes(f.size)}</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {!isPublished && (
            <div>
              <label htmlFor="commit-msg" className="block text-xs font-medium text-[#a5b1cd]">
                Commit Message
              </label>
              <input
                id="commit-msg"
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={isPublishing}
                className="mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              <strong>Publish Failed:</strong> {error}
            </div>
          )}

          {isPublished && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200 space-y-1.5">
              <p className="font-semibold text-sm">Committed successfully!</p>
              {session.mode === 'local-dev' ? (
                <p>Saved directly to local repository files (`src/data/portfolio.json` and `public/`).</p>
              ) : (
                <p>GitHub Actions is building and deploying your updated portfolio to GitHub Pages (usually takes 45–90 seconds).</p>
              )}
              <div className="flex flex-wrap gap-3 pt-1">
                {commitUrl && (
                  <a href={commitUrl} target="_blank" rel="noreferrer" className="underline hover:text-white">
                    View Commit ↗
                  </a>
                )}
                {deployRunUrl && (
                  <a href={deployRunUrl} target="_blank" rel="noreferrer" className="underline hover:text-white">
                    View GitHub Actions Deploy ↗
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPublishing}
            className="rounded-lg border border-[#2b3b5e] px-4 py-2 text-sm text-[#a5b1cd] hover:text-white disabled:opacity-50"
          >
            {isPublished ? 'Done' : 'Cancel'}
          </button>
          {!isPublished && (
            <button
              type="button"
              onClick={() => onPublish(message)}
              disabled={isPublishing}
              className="rounded-lg bg-[#f2c811] px-5 py-2 text-sm font-semibold text-[#111a2e] hover:bg-[#ffd92e] disabled:opacity-50"
            >
              {isPublishing ? 'Publishing…' : 'Publish Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
