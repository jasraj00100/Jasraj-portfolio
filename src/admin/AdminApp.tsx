import { useEffect, useMemo, useState } from 'react';
import defaultPortfolio from '../data/portfolio.json';
import type { MediaAsset, PortfolioData } from '../types/portfolio';
import type { AdminNavId, AdminSession, PendingFileOp, PublishStatus } from './types';
import {
  fileToBase64,
  sanitizeFilename,
  validateImageFile,
  validatePdfFile,
} from './fileValidation';
import {
  fetchPortfolioFromGitHub,
  getWorkflowRunForCommit,
  publishToGitHub,
} from './githubApi';
import { AuthGate } from './components/AuthGate';
import { PreviewModal } from './components/PreviewModal';
import { PublishModal } from './components/PublishModal';
import { DashboardPanel } from './panels/DashboardPanel';
import { ProfilePanel } from './panels/ProfilePanel';
import { AboutPanel } from './panels/AboutPanel';
import { MediaPanel } from './panels/MediaPanel';
import { SkillsPanel } from './panels/SkillsPanel';
import { ProjectsPanel } from './panels/ProjectsPanel';
import { ExperiencePanel } from './panels/ExperiencePanel';
import { EducationPanel } from './panels/EducationPanel';
import { ResumePanel } from './panels/ResumePanel';
import { SocialPanel } from './panels/SocialPanel';
import { SectionsPanel } from './panels/SectionsPanel';
import { SettingsPanel } from './panels/SettingsPanel';

const SESSION_KEY = 'portfolio_admin_session_v1';
const DRAFT_KEY = 'portfolio_admin_draft_v1';

const navItems: { id: AdminNavId; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'profile', label: 'Profile' },
  { id: 'about', label: 'About Me' },
  { id: 'media', label: 'Images & Media' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'resume', label: 'Resume' },
  { id: 'social', label: 'Social Links' },
  { id: 'sections', label: 'Website Sections' },
  { id: 'settings', label: 'Settings' },
];

export function AdminApp() {
  const [session, setSession] = useState<AdminSession | null>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as AdminSession) : null;
    } catch {
      return null;
    }
  });

  const [published, setPublished] = useState<PortfolioData>(defaultPortfolio as PortfolioData);
  const [draft, setDraft] = useState<PortfolioData>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? (JSON.parse(raw) as PortfolioData) : (defaultPortfolio as PortfolioData);
    } catch {
      return defaultPortfolio as PortfolioData;
    }
  });

  const [activeNav, setActiveNav] = useState<AdminNavId>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<PendingFileOp[]>([]);
  const [status, setStatus] = useState<PublishStatus>('idle');
  const [toast, setToast] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [commitUrl, setCommitUrl] = useState<string | null>(null);
  const [deployRunUrl, setDeployRunUrl] = useState<string | null>(null);

  // Sync latest published snapshot when authenticated
  useEffect(() => {
    if (!session) return;
    if (session.mode === 'local-dev') {
      fetch('/api/local-cms/current')
        .then((r) => (r.ok ? r.json() : null))
        .then((remote: PortfolioData | null) => {
          if (remote) {
            setPublished(remote);
            if (!localStorage.getItem(DRAFT_KEY)) setDraft(remote);
          }
        })
        .catch(() => {});
    } else if (session.token) {
      fetchPortfolioFromGitHub(session.token, session.owner, session.repo, session.branch)
        .then((remote) => {
          setPublished(remote);
          if (!localStorage.getItem(DRAFT_KEY)) setDraft(remote);
        })
        .catch(() => {});
    }
  }, [session]);

  const modifiedSections = useMemo(() => {
    const diffs: string[] = [];
    const checks: [string, keyof PortfolioData][] = [
      ['Profile', 'profile'],
      ['About Me', 'about'],
      ['Social Links', 'socialLinks'],
      ['Skills', 'skills'],
      ['Projects', 'projects'],
      ['Experience', 'experience'],
      ['Education', 'education'],
      ['Achievements', 'achievements'],
      ['Website Sections', 'sections'],
      ['Media Library', 'media'],
      ['Settings', 'settings'],
    ];
    for (const [label, key] of checks) {
      if (JSON.stringify(draft[key]) !== JSON.stringify(published[key])) {
        diffs.push(label);
      }
    }
    if (pendingFiles.length > 0 && !diffs.includes('Media Library')) {
      diffs.push('Media Assets');
    }
    return diffs;
  }, [draft, published, pendingFiles]);

  useEffect(() => {
    if (modifiedSections.length > 0 && status !== 'publishing') {
      setStatus('draft');
    } else if (modifiedSections.length === 0 && status === 'draft') {
      setStatus('idle');
    }
  }, [modifiedSections.length, status]);

  const pendingPreviewMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const op of pendingFiles) {
      if (op.action === 'upload' && op.previewDataUrl) {
        map.set(op.publicPath, op.previewDataUrl);
      }
    }
    return map;
  }, [pendingFiles]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const updateDraft = (updater: (prev: PortfolioData) => PortfolioData) => {
    setDraft((prev) => {
      const next = { ...updater(prev), updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch { /* ignore */ }
      return next;
    });
  };

  const handleUploadMediaFile = async (file: File): Promise<MediaAsset | null> => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const err = isPdf ? validatePdfFile(file) : validateImageFile(file);
    if (err) {
      showToast(err);
      return null;
    }

    const safeName = `${Date.now()}-${sanitizeFilename(file.name)}`;
    const repoPath = `public/uploads/${safeName}`;
    const publicPath = `./uploads/${safeName}`;
    const { base64, dataUrl } = await fileToBase64(file);

    const asset: MediaAsset = {
      id: `media-${Date.now()}`,
      filename: safeName,
      path: publicPath,
      mimeType: file.type || (isPdf ? 'application/pdf' : 'image/webp'),
      size: file.size,
      alt: file.name.replace(/\.[^.]+$/, ''),
      uploadedAt: new Date().toISOString(),
    };

    setPendingFiles((prev) => [
      ...prev.filter((p) => p.repoPath !== repoPath),
      { repoPath, publicPath, action: 'upload', base64, previewDataUrl: dataUrl, mimeType: asset.mimeType, size: file.size },
    ]);

    updateDraft((prev) => ({ ...prev, media: [asset, ...prev.media] }));
    showToast(`Staged ${safeName} (ready to publish)`);
    return asset;
  };

  const handleDeleteMediaAsset = (asset: MediaAsset) => {
    const cleanRel = asset.path.replace(/^\.\//, '');
    const repoPath = `public/${cleanRel}`;
    setPendingFiles((prev) => [
      ...prev.filter((p) => p.repoPath !== repoPath),
      { repoPath, publicPath: asset.path, action: 'delete' },
    ]);

    updateDraft((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== asset.id),
      profile: {
        ...prev.profile,
        avatar: prev.profile.avatar === asset.path ? '' : prev.profile.avatar,
        resumeUrl: prev.profile.resumeUrl === asset.path ? '' : prev.profile.resumeUrl,
      },
      projects: prev.projects.map((p) => ({
        ...p,
        thumbnail: p.thumbnail === asset.path ? '' : p.thumbnail,
        screenshots: p.screenshots?.filter((s) => s.image !== asset.path),
      })),
    }));
    showToast(`Removed ${asset.filename}`);
  };

  const handleRenameMediaAsset = (asset: MediaAsset, newFilename: string) => {
    const clean = sanitizeFilename(newFilename);
    updateDraft((prev) => ({
      ...prev,
      media: prev.media.map((m) => (m.id === asset.id ? { ...m, filename: clean } : m)),
    }));
  };

  const handleUploadResume = async (file: File) => {
    const { base64, dataUrl } = await fileToBase64(file);
    const repoPath = 'public/resume.pdf';
    const publicPath = './resume.pdf';

    setPendingFiles((prev) => [
      ...prev.filter((p) => p.repoPath !== repoPath),
      { repoPath, publicPath, action: 'upload', base64, previewDataUrl: dataUrl, mimeType: 'application/pdf', size: file.size },
    ]);

    const resumeAsset: MediaAsset = {
      id: 'media-resume-pdf',
      filename: file.name,
      path: publicPath,
      mimeType: 'application/pdf',
      size: file.size,
      alt: 'Resume PDF',
      caption: 'Current Resume',
      uploadedAt: new Date().toISOString(),
    };

    updateDraft((prev) => ({
      ...prev,
      profile: { ...prev.profile, resumeUrl: publicPath, resumeFilename: file.name },
      media: [resumeAsset, ...prev.media.filter((m) => m.path !== publicPath)],
    }));
    showToast('Resume PDF staged! Publish to update live site.');
  };

  const handleRemoveResume = () => {
    setPendingFiles((prev) => [
      ...prev.filter((p) => p.repoPath !== 'public/resume.pdf'),
      { repoPath: 'public/resume.pdf', publicPath: './resume.pdf', action: 'delete' },
    ]);
    updateDraft((prev) => ({
      ...prev,
      profile: { ...prev.profile, resumeUrl: '', resumeFilename: '' },
      media: prev.media.filter((m) => m.path !== './resume.pdf'),
    }));
    showToast('Resume removed from draft.');
  };

  const handlePublish = async (commitMessage: string) => {
    if (!session) return;
    setStatus('publishing');
    setPublishError(null);
    setCommitUrl(null);
    setDeployRunUrl(null);

    try {
      if (session.mode === 'local-dev') {
        const res = await fetch('/api/local-cms/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            portfolio: draft,
            files: pendingFiles.map((f) => ({
              path: f.repoPath,
              base64: f.base64,
              delete: f.action === 'delete',
            })),
          }),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || 'Local publish failed');
      } else {
        if (!session.token) throw new Error('Missing GitHub token');
        const res = await publishToGitHub({
          token: session.token,
          owner: session.owner,
          repo: session.repo,
          branch: session.branch,
          portfolio: draft,
          pendingFiles,
          commitMessage,
        });
        setCommitUrl(res.commitUrl);

        // Poll once after short delay to link the GitHub Actions deployment run
        setTimeout(async () => {
          try {
            if (!session.token) return;
            const run = await getWorkflowRunForCommit(session.token, session.owner, session.repo, res.commitSha);
            if (run?.html_url) setDeployRunUrl(run.html_url);
          } catch { /* ignore */ }
        }, 2500);
      }

      setPublished(draft);
      setPendingFiles([]);
      localStorage.removeItem(DRAFT_KEY);
      setStatus('published');
    } catch (err) {
      setStatus('failed');
      setPublishError(err instanceof Error ? err.message : 'Publishing failed');
    }
  };

  if (!session) {
    return (
      <AuthGate
        defaultOwner={defaultPortfolio.profile.githubUser || 'jasraj00100'}
        defaultRepo="Jasraj-portfolio"
        onAuthenticated={(s) => {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
          setSession(s);
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a101f] text-[#e9eefb]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#243456] bg-[#0c1425] transition-transform lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#243456] px-5">
          <span className="font-display text-base font-bold tracking-tight">
            {draft.profile.name} <span className="text-xs font-normal text-[#7db2ff]">Admin</span>
          </span>
          <button type="button" onClick={() => setMobileNavOpen(false)} className="text-sm text-[#a5b1cd] lg:hidden">
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-[#17223a] text-[#7db2ff] ring-1 ring-[#7db2ff]/40'
                    : 'text-[#a5b1cd] hover:bg-[#111a2e] hover:text-[#e9eefb]'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#243456] p-4 text-xs">
          <p className="truncate font-medium text-[#e9eefb]">{session.login}</p>
          <div className="mt-2 flex items-center justify-between">
            <a href="../" target="_blank" rel="noreferrer" className="text-[#7db2ff] hover:underline">
              Live Site ↗
            </a>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem(SESSION_KEY);
                setSession(null);
              }}
              className="text-[#a5b1cd] hover:text-red-300"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 flex-wrap items-center justify-between gap-3 border-b border-[#243456] bg-[#0c1425]/90 px-5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg border border-[#2b3b5e] px-2.5 py-1.5 text-xs lg:hidden"
            >
              Menu
            </button>
            <h1 className="font-display text-base font-semibold">
              {navItems.find((n) => n.id === activeNav)?.label}
            </h1>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                status === 'draft'
                  ? 'bg-[#f2c811]/15 text-[#f2c811]'
                  : status === 'published'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : status === 'failed'
                      ? 'bg-red-500/15 text-red-300'
                      : 'bg-[#17223a] text-[#a5b1cd]'
              }`}
            >
              {status === 'idle' ? 'Synced' : status.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
                showToast('Draft saved locally');
              }}
              className="rounded-lg border border-[#2b3b5e] px-3 py-1.5 text-xs font-medium text-[#e9eefb] hover:border-[#7db2ff]"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="rounded-lg border border-[#2b3b5e] bg-[#17223a] px-3 py-1.5 text-xs font-medium text-[#e9eefb] hover:border-[#7db2ff]"
            >
              Visual Preview
            </button>
            <button
              type="button"
              onClick={() => {
                setPublishError(null);
                setShowPublish(true);
              }}
              className="rounded-lg bg-[#f2c811] px-4 py-1.5 text-xs font-semibold text-[#111a2e] hover:bg-[#ffd92e]"
            >
              Publish {modifiedSections.length > 0 ? `(${modifiedSections.length})` : ''}
            </button>
          </div>
        </header>

        <main className={`mx-auto w-full max-w-5xl flex-1 p-5 sm:p-8 ${showPreview ? 'hidden' : ''}`}>
          {activeNav === 'dashboard' && (
            <DashboardPanel
              data={draft}
              session={session}
              modifiedSections={modifiedSections}
              status={status}
              onNavigate={setActiveNav}
              onOpenPreview={() => setShowPreview(true)}
              onOpenPublish={() => setShowPublish(true)}
            />
          )}
          {activeNav === 'profile' && (
            <ProfilePanel
              data={draft}
              pendingPreviewMap={pendingPreviewMap}
              onChange={updateDraft}
              onUploadFile={handleUploadMediaFile}
            />
          )}
          {activeNav === 'about' && <AboutPanel data={draft} onChange={updateDraft} />}
          {activeNav === 'media' && (
            <MediaPanel
              data={draft}
              pendingPreviewMap={pendingPreviewMap}
              onChange={updateDraft}
              onUploadFile={handleUploadMediaFile}
              onDeleteAsset={handleDeleteMediaAsset}
              onRenameAsset={handleRenameMediaAsset}
            />
          )}
          {activeNav === 'skills' && <SkillsPanel data={draft} onChange={updateDraft} />}
          {activeNav === 'projects' && (
            <ProjectsPanel
              data={draft}
              pendingPreviewMap={pendingPreviewMap}
              onChange={updateDraft}
              onUploadFile={handleUploadMediaFile}
              onOpenPreview={() => setShowPreview(true)}
            />
          )}
          {activeNav === 'experience' && <ExperiencePanel data={draft} onChange={updateDraft} />}
          {activeNav === 'education' && <EducationPanel data={draft} onChange={updateDraft} />}
          {activeNav === 'resume' && (
            <ResumePanel
              data={draft}
              pendingPreviewMap={pendingPreviewMap}
              onUploadResume={handleUploadResume}
              onRemoveResume={handleRemoveResume}
            />
          )}
          {activeNav === 'social' && <SocialPanel data={draft} onChange={updateDraft} />}
          {activeNav === 'sections' && (
            <SectionsPanel
              data={draft}
              pendingPreviewMap={pendingPreviewMap}
              onChange={updateDraft}
              onUploadFile={handleUploadMediaFile}
            />
          )}
          {activeNav === 'settings' && (
            <SettingsPanel
              data={draft}
              session={session}
              onChange={updateDraft}
              onResetDraft={() => {
                setDraft(published);
                setPendingFiles([]);
                localStorage.removeItem(DRAFT_KEY);
                setStatus('idle');
                showToast('Discarded unsaved draft changes');
              }}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#7db2ff]/40 bg-[#17223a] px-4 py-3 text-xs font-medium text-[#e9eefb] shadow-2xl">
          {toast}
        </div>
      )}

      {showPreview && (
        <PreviewModal
          data={draft}
          pendingPreviewMap={pendingPreviewMap}
          onJumpToSection={(nav) => setActiveNav(nav)}
          onClose={() => setShowPreview(false)}
        />
      )}

      {showPublish && (
        <PublishModal
          session={session}
          modifiedSections={modifiedSections}
          pendingFiles={pendingFiles}
          status={status}
          error={publishError}
          commitUrl={commitUrl}
          deployRunUrl={deployRunUrl}
          onPublish={handlePublish}
          onClose={() => {
            setShowPublish(false);
            if (status === 'published') setStatus('idle');
          }}
        />
      )}
    </div>
  );
}
