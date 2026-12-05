import type { PortfolioData } from '../../types/portfolio';
import type { AdminNavId, AdminSession, PublishStatus } from '../types';

export function DashboardPanel({
  data,
  session,
  modifiedSections,
  status,
  onNavigate,
  onOpenPreview,
  onOpenPublish,
}: {
  data: PortfolioData;
  session: AdminSession;
  modifiedSections: string[];
  status: PublishStatus;
  onNavigate: (nav: AdminNavId) => void;
  onOpenPreview: () => void;
  onOpenPublish: () => void;
}) {
  const publishedProjects = data.projects.filter((p) => p.published !== false).length;
  const featuredProjects = data.projects.filter((p) => p.featured).length;
  const visibleSections = data.sections.filter((s) => s.visible).length;

  const cards: { label: string; value: string | number; sub: string; nav: AdminNavId }[] = [
    { label: 'Projects', value: publishedProjects, sub: `${featuredProjects} featured · ${data.projects.length} total`, nav: 'projects' },
    { label: 'Skills', value: data.skills.length, sub: `${data.learningSkills.length} currently learning`, nav: 'skills' },
    { label: 'Media Assets', value: data.media.length, sub: 'Images & PDF documents', nav: 'media' },
    { label: 'Visible Sections', value: visibleSections, sub: `${data.sections.length} total sections`, nav: 'sections' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#7db2ff]">Portfolio Overview</p>
          <h2 className="mt-1 font-display text-2xl font-bold">Welcome back, {data.profile.name}</h2>
          <p className="mt-1 text-sm text-[#a5b1cd]">
            Connected to <code className="text-[#e9eefb]">{session.owner}/{session.repo}</code> ({session.branch}) · Status:{' '}
            <span className="font-medium text-[#f2c811] capitalize">{status === 'idle' ? 'Synced' : status}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenPreview}
            className="rounded-lg border border-[#2b3b5e] bg-[#17223a] px-4 py-2.5 text-sm font-medium text-[#e9eefb] hover:border-[#7db2ff]"
          >
            Visual Preview
          </button>
          <button
            type="button"
            onClick={onOpenPublish}
            className="rounded-lg bg-[#f2c811] px-4 py-2.5 text-sm font-semibold text-[#111a2e] hover:bg-[#ffd92e]"
          >
            Publish Changes {modifiedSections.length > 0 ? `(${modifiedSections.length})` : ''}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onNavigate(c.nav)}
            className="rounded-xl border border-[#243456] bg-[#111a2e] p-5 text-left transition hover:border-[#7db2ff]"
          >
            <p className="text-xs font-medium text-[#a5b1cd]">{c.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#e9eefb]">{c.value}</p>
            <p className="mt-1 text-xs text-[#7db2ff]">{c.sub}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#243456] bg-[#111a2e] p-6">
          <h3 className="font-display text-lg font-semibold">Quick Actions</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { label: '+ Add New Project', nav: 'projects' as AdminNavId },
              { label: 'Edit Profile & Photo', nav: 'profile' as AdminNavId },
              { label: 'Replace Resume PDF', nav: 'resume' as AdminNavId },
              { label: 'Manage Media Library', nav: 'media' as AdminNavId },
              { label: 'Reorder Sections', nav: 'sections' as AdminNavId },
              { label: 'Update Social Links', nav: 'social' as AdminNavId },
            ].map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={() => onNavigate(a.nav)}
                className="rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-4 py-3 text-left text-sm font-medium text-[#e9eefb] transition hover:border-[#7db2ff] hover:text-[#7db2ff]"
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#243456] bg-[#111a2e] p-6">
          <h3 className="font-display text-lg font-semibold">Draft &amp; Publishing</h3>
          {modifiedSections.length > 0 ? (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-[#a5b1cd]">
                You have unsaved/unpublished edits in:
              </p>
              <ul className="flex flex-wrap gap-2">
                {modifiedSections.map((s) => (
                  <li key={s} className="rounded-full border border-[#f2c811]/40 bg-[#f2c811]/10 px-3 py-1 text-xs text-[#f2c811]">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#a5b1cd]">
              Your draft matches the latest published portfolio. Make any edits in the sidebar, preview them live, and click Publish when ready.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
