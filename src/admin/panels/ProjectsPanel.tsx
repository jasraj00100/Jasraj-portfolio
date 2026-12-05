import { useState } from 'react';
import type { MediaAsset, PortfolioData, ProjectItem, ProjectScreenshot } from '../../types/portfolio';
import { resolveAdminPreviewUrl } from '../fileValidation';
import { MediaPickerModal } from '../components/MediaPickerModal';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

function emptyProject(): ProjectItem {
  return {
    id: `proj-${Date.now()}`,
    name: '',
    shortName: '',
    subtitle: '',
    kind: 'data',
    category: 'Data & Analytics',
    featured: false,
    published: true,
    summary: '',
    tech: [],
    built: [],
    findings: [],
    repoUrl: '',
    demoUrl: '',
    thumbnail: '',
    screenshots: [],
  };
}

export function ProjectsPanel({
  data,
  pendingPreviewMap,
  onChange,
  onUploadFile,
  onOpenPreview,
}: {
  data: PortfolioData;
  pendingPreviewMap: Map<string, string>;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onUploadFile: (file: File) => Promise<MediaAsset | null>;
  onOpenPreview: () => void;
}) {
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [techInput, setTechInput] = useState('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'thumbnail' | 'screenshot' | null>(null);

  const saveProject = () => {
    if (!editing || !editing.name.trim()) return;
    const normalized: ProjectItem = {
      ...editing,
      shortName: editing.shortName.trim() || editing.name.trim(),
      built: editing.built.filter((b) => b.trim()),
      findings: editing.findings?.filter((f) => f.trim()),
    };

    onChange((prev) => {
      const exists = prev.projects.some((p) => p.id === normalized.id);
      return {
        ...prev,
        projects: exists
          ? prev.projects.map((p) => (p.id === normalized.id ? normalized : p))
          : [normalized, ...prev.projects],
      };
    });
    setEditing(null);
    setIsNew(false);
  };

  const handleDrop = (dropIndex: number) => {
    if (dragIndex === null || dragIndex === dropIndex) return;
    onChange((prev) => {
      const next = [...prev.projects];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(dropIndex, 0, moved);
      return { ...prev, projects: next };
    });
    setDragIndex(null);
  };

  if (editing) {
    return (
      <div className="space-y-6 rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#243456] pb-4">
          <h2 className="font-display text-xl font-semibold">{isNew ? 'Add New Project' : `Edit: ${editing.name}`}</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setIsNew(false);
              }}
              className="rounded-lg border border-[#2b3b5e] px-4 py-2 text-xs text-[#a5b1cd]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveProject}
              className="rounded-lg bg-[#f2c811] px-5 py-2 text-xs font-semibold text-[#111a2e] hover:bg-[#ffd92e]"
            >
              Save Project
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Project Title *</label>
            <input
              type="text"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="e.g. Lending Club Analysis Dashboard"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Subtitle</label>
            <input
              type="text"
              value={editing.subtitle || ''}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              placeholder="e.g. Credit Risk & Loan Performance Analysis"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Category</label>
            <input
              type="text"
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              placeholder="e.g. Power BI & BI Dashboards"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Display Group</label>
            <select
              value={editing.kind}
              onChange={(e) => setEditing({ ...editing, kind: e.target.value as ProjectItem['kind'] })}
              className={inputCls}
            >
              <option value="data">Data / Dashboard (Full Card)</option>
              <option value="software">Software / C++ (Compact List)</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">GitHub Repository URL</label>
            <input
              type="url"
              value={editing.repoUrl}
              onChange={(e) => setEditing({ ...editing, repoUrl: e.target.value })}
              placeholder="https://github.com/jasraj00100/..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Live Dashboard / Demo URL (optional)</label>
            <input
              type="url"
              value={editing.demoUrl || ''}
              onChange={(e) => setEditing({ ...editing, demoUrl: e.target.value })}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={editing.featured}
              onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              className="accent-[#f2c811]"
            />
            Featured Project
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              className="accent-[#7db2ff]"
            />
            Published (visible on public site)
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#a5b1cd]">Project Description / Summary</label>
          <textarea
            rows={3}
            value={editing.summary}
            onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#a5b1cd]">Technologies Used</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {editing.tech.map((t, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 rounded-full border border-[#2b3b5e] bg-[#0c1425] px-3 py-1 text-xs">
                {t}
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, tech: editing.tech.filter((_, idx) => idx !== i) })}
                  className="hover:text-red-300"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex max-w-sm gap-2">
            <input
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="Add tech (e.g. Power BI)"
              className="w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-1.5 text-sm text-[#e9eefb]"
            />
            <button
              type="button"
              onClick={() => {
                if (!techInput.trim()) return;
                setEditing({ ...editing, tech: [...editing.tech, techInput.trim()] });
                setTechInput('');
              }}
              className="rounded-lg bg-[#1e2c4a] px-3 py-1.5 text-xs font-medium"
            >
              Add
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#a5b1cd]">What I Built (Bullet Points)</label>
              <button
                type="button"
                onClick={() => setEditing({ ...editing, built: [...editing.built, ''] })}
                className="text-xs text-[#7db2ff] hover:underline"
              >
                + Add Bullet
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {editing.built.map((b, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={b}
                    onChange={(e) => {
                      const next = [...editing.built];
                      next[i] = e.target.value;
                      setEditing({ ...editing, built: next });
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, built: editing.built.filter((_, idx) => idx !== i) })}
                    className="mt-1 rounded border border-red-500/40 px-2.5 text-xs text-red-300"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#a5b1cd]">Key Findings &amp; Outcomes</label>
              <button
                type="button"
                onClick={() => setEditing({ ...editing, findings: [...(editing.findings || []), ''] })}
                className="text-xs text-[#7db2ff] hover:underline"
              >
                + Add Finding
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {(editing.findings || []).map((f, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={f}
                    onChange={(e) => {
                      const next = [...(editing.findings || [])];
                      next[i] = e.target.value;
                      setEditing({ ...editing, findings: next });
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({ ...editing, findings: (editing.findings || []).filter((_, idx) => idx !== i) })
                    }
                    className="mt-1 rounded border border-red-500/40 px-2.5 text-xs text-red-300"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#243456] bg-[#0c1425] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Thumbnail &amp; Screenshots</h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPickerTarget('thumbnail')}
                className="rounded-lg border border-[#2b3b5e] px-3 py-1.5 text-xs text-[#e9eefb] hover:border-[#7db2ff]"
              >
                Set Thumbnail
              </button>
              <button
                type="button"
                onClick={() => setPickerTarget('screenshot')}
                className="rounded-lg bg-[#7db2ff] px-3 py-1.5 text-xs font-semibold text-[#0c1425]"
              >
                + Add Screenshot
              </button>
            </div>
          </div>

          {editing.thumbnail && (
            <div className="flex items-center gap-4">
              <img
                src={resolveAdminPreviewUrl(editing.thumbnail, pendingPreviewMap)}
                alt="Thumbnail"
                className="h-16 w-28 rounded border border-[#2b3b5e] object-cover"
              />
              <div>
                <p className="text-xs font-medium">Thumbnail: {editing.thumbnail}</p>
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, thumbnail: '' })}
                  className="mt-1 text-xs text-red-300 hover:underline"
                >
                  Remove thumbnail
                </button>
              </div>
            </div>
          )}

          {(editing.screenshots || []).length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(editing.screenshots || []).map((s, idx) => (
                <div key={s.id} className="rounded-lg border border-[#2b3b5e] bg-[#111a2e] p-3 space-y-2">
                  <img
                    src={resolveAdminPreviewUrl(s.image, pendingPreviewMap)}
                    alt={s.alt}
                    className="aspect-video w-full rounded object-cover"
                  />
                  <input
                    type="text"
                    value={s.label}
                    placeholder="Tab label"
                    onChange={(e) => {
                      const next = [...(editing.screenshots || [])];
                      next[idx] = { ...s, label: e.target.value };
                      setEditing({ ...editing, screenshots: next });
                    }}
                    className="w-full rounded border border-[#2b3b5e] bg-[#0c1425] px-2 py-1 text-xs"
                  />
                  <input
                    type="text"
                    value={s.caption}
                    placeholder="Caption"
                    onChange={(e) => {
                      const next = [...(editing.screenshots || [])];
                      next[idx] = { ...s, caption: e.target.value };
                      setEditing({ ...editing, screenshots: next });
                    }}
                    className="w-full rounded border border-[#2b3b5e] bg-[#0c1425] px-2 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        screenshots: (editing.screenshots || []).filter((item) => item.id !== s.id),
                      })
                    }
                    className="text-xs text-red-300 hover:underline"
                  >
                    Remove screenshot
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {pickerTarget && (
          <MediaPickerModal
            media={data.media}
            pendingPreviewMap={pendingPreviewMap}
            onUploadFile={onUploadFile}
            onSelect={(asset) => {
              if (pickerTarget === 'thumbnail') {
                setEditing({ ...editing, thumbnail: asset.path });
              } else {
                const shot: ProjectScreenshot = {
                  id: `shot-${Date.now()}`,
                  label: asset.filename.replace(/\.[^.]+$/, ''),
                  image: asset.path,
                  alt: asset.alt || asset.filename,
                  caption: asset.caption || '',
                };
                setEditing({ ...editing, screenshots: [...(editing.screenshots || []), shot] });
              }
              setPickerTarget(null);
            }}
            onClose={() => setPickerTarget(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <div>
          <h2 className="font-display text-xl font-semibold">Projects</h2>
          <p className="mt-1 text-sm text-[#a5b1cd]">
            Drag and drop to reorder projects, feature/hide items, or add new projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing(emptyProject());
          }}
          className="rounded-lg bg-[#7db2ff] px-4 py-2.5 text-sm font-semibold text-[#0c1425] hover:bg-[#97c2ff]"
        >
          + Add New Project
        </button>
      </div>

      <div className="space-y-3">
        {data.projects.map((p, idx) => (
          <div
            key={p.id}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(idx)}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#243456] bg-[#111a2e] p-4 transition hover:border-[#2b3b5e]"
          >
            <div className="flex items-center gap-4">
              <span className="cursor-grab text-[#a5b1cd]" title="Drag to reorder">
                ⋮⋮
              </span>
              {(p.thumbnail || p.screenshots?.[0]?.image) && (
                <img
                  src={resolveAdminPreviewUrl(p.thumbnail || p.screenshots![0].image, pendingPreviewMap)}
                  alt={p.name}
                  className="h-14 w-24 rounded border border-[#2b3b5e] object-cover"
                />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-[#e9eefb]">{p.name}</h3>
                  {p.featured && (
                    <span className="rounded-full bg-[#f2c811]/20 px-2 py-0.5 text-[11px] font-medium text-[#f2c811]">
                      Featured
                    </span>
                  )}
                  {p.published === false && (
                    <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[11px] font-medium text-red-300">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#a5b1cd]">
                  {p.category} · {p.tech.join(', ')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    projects: prev.projects.map((item) =>
                      item.id === p.id ? { ...item, featured: !item.featured } : item,
                    ),
                  }))
                }
                className="rounded-lg border border-[#2b3b5e] px-2.5 py-1.5 text-xs text-[#f2c811] hover:bg-[#17223a]"
              >
                {p.featured ? 'Unfeature' : 'Feature'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    projects: prev.projects.map((item) =>
                      item.id === p.id ? { ...item, published: item.published === false } : item,
                    ),
                  }))
                }
                className="rounded-lg border border-[#2b3b5e] px-2.5 py-1.5 text-xs text-[#a5b1cd] hover:text-white"
              >
                {p.published === false ? 'Publish' : 'Hide'}
              </button>
              <button
                type="button"
                onClick={onOpenPreview}
                className="rounded-lg border border-[#2b3b5e] px-2.5 py-1.5 text-xs text-[#a5b1cd] hover:text-white"
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsNew(false);
                  setEditing(structuredClone(p));
                }}
                className="rounded-lg bg-[#1e2c4a] px-3 py-1.5 text-xs font-medium text-[#e9eefb] hover:bg-[#2b3b5e]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(p)}
                className="rounded-lg border border-red-500/40 px-2.5 py-1.5 text-xs text-red-300 hover:bg-red-500/10"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-red-500/40 bg-[#111a2e] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-semibold text-red-300">Delete Project?</h3>
            <p className="mt-2 text-sm text-[#a5b1cd]">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? Associated media files remain safely in the Media Library so no other section breaks.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#2b3b5e] px-4 py-2 text-xs text-[#a5b1cd]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange((prev) => ({
                    ...prev,
                    projects: prev.projects.filter((item) => item.id !== deleteTarget.id),
                  }));
                  setDeleteTarget(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
