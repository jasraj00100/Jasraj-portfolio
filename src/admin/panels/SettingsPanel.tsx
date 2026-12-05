import type { PortfolioData } from '../../types/portfolio';
import type { AdminSession } from '../types';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

export function SettingsPanel({
  data,
  session,
  onChange,
  onResetDraft,
}: {
  data: PortfolioData;
  session: AdminSession;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onResetDraft: () => void;
}) {
  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold">Site &amp; SEO Settings</h2>

        <div>
          <label className="block text-xs text-[#a5b1cd]">Browser Tab Title</label>
          <input
            type="text"
            value={data.settings.siteTitle}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, settings: { ...prev.settings, siteTitle: e.target.value } }))
            }
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs text-[#a5b1cd]">Meta Description</label>
          <textarea
            rows={2}
            value={data.settings.metaDescription}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, settings: { ...prev.settings, metaDescription: e.target.value } }))
            }
            className={inputCls}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-[#a5b1cd]">Hero Primary Button Label</label>
            <input
              type="text"
              value={data.settings.heroPrimaryCtaLabel}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, settings: { ...prev.settings, heroPrimaryCtaLabel: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs text-[#a5b1cd]">Footer Note</label>
            <input
              type="text"
              value={data.settings.footerNote}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, settings: { ...prev.settings, footerNote: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold">GitHub Integration &amp; Session</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-[#a5b1cd]">GitHub Activity Username</label>
            <input
              type="text"
              value={data.profile.githubUser}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, profile: { ...prev.profile, githubUser: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs text-[#a5b1cd]">Hidden GitHub Repositories (comma-separated)</label>
            <input
              type="text"
              value={data.profile.githubHide.join(', ')}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  profile: {
                    ...prev.profile,
                    githubHide: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#243456] bg-[#0c1425] p-4 text-xs text-[#a5b1cd] space-y-1">
          <p>
            <strong className="text-[#e9eefb]">Signed in as:</strong> {session.login} ({session.mode})
          </p>
          <p>
            <strong className="text-[#e9eefb]">Repository:</strong> {session.owner}/{session.repo} (branch: {session.branch})
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onResetDraft}
            className="rounded-lg border border-red-500/40 px-4 py-2 text-xs text-red-300 hover:bg-red-500/10"
          >
            Discard All Unsaved Draft Changes
          </button>
        </div>
      </div>
    </div>
  );
}
