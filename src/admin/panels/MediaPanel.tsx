import { useState } from 'react';
import type { MediaAsset, PortfolioData } from '../../types/portfolio';
import { formatBytes, getMediaUsage, resolveAdminPreviewUrl } from '../fileValidation';

export function MediaPanel({
  data,
  pendingPreviewMap,
  onChange,
  onUploadFile,
  onDeleteAsset,
  onRenameAsset,
}: {
  data: PortfolioData;
  pendingPreviewMap: Map<string, string>;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onUploadFile: (file: File) => Promise<MediaAsset | null>;
  onDeleteAsset: (asset: MediaAsset) => void;
  onRenameAsset: (asset: MediaAsset, newFilename: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<{ asset: MediaAsset; usedIn: string[] } | null>(null);

  const filtered = data.media.filter((m) => m.filename.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <div>
          <h2 className="font-display text-xl font-semibold">Images &amp; Media Library</h2>
          <p className="mt-1 text-sm text-[#a5b1cd]">
            Upload JPG, PNG, WebP, SVG (max 5 MB) or PDF documents (max 10 MB).
          </p>
        </div>

        <label className="cursor-pointer rounded-lg bg-[#7db2ff] px-4 py-2.5 text-sm font-semibold text-[#0c1425] hover:bg-[#97c2ff]">
          + Upload Images / PDF
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/svg+xml,.pdf"
            className="hidden"
            onChange={async (e) => {
              const files = Array.from(e.target.files || []);
              for (const f of files) {
                await onUploadFile(f);
              }
              e.target.value = '';
            }}
          />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search media by filename…"
          className="w-full max-w-md rounded-lg border border-[#2b3b5e] bg-[#111a2e] px-4 py-2.5 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none"
        />
        <span className="text-xs text-[#a5b1cd]">{filtered.length} files</span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((asset) => {
          const usedIn = getMediaUsage(data, asset.path);
          const isPdf = asset.mimeType === 'application/pdf';
          return (
            <div key={asset.id} className="flex flex-col overflow-hidden rounded-xl border border-[#243456] bg-[#111a2e]">
              <div className="relative aspect-video bg-[#0c1425]">
                {isPdf ? (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-[#f2c811]">
                    <span className="text-lg font-bold">PDF</span>
                    <span className="text-xs text-[#a5b1cd]">{asset.filename}</span>
                  </div>
                ) : (
                  <img
                    src={resolveAdminPreviewUrl(asset.path, pendingPreviewMap)}
                    alt={asset.alt || asset.filename}
                    className="h-full w-full object-cover"
                  />
                )}
                {usedIn.length > 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#0c1425]">
                    In Use ({usedIn.length})
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                <div className="space-y-2">
                  {editingId === asset.id ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        className="w-full rounded border border-[#7db2ff] bg-[#0c1425] px-2 py-1 text-xs text-[#e9eefb]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (renameValue.trim()) onRenameAsset(asset, renameValue.trim());
                          setEditingId(null);
                        }}
                        className="rounded bg-[#7db2ff] px-2.5 py-1 text-xs font-semibold text-[#0c1425]"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold">{asset.filename}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(asset.id);
                          setRenameValue(asset.filename);
                        }}
                        className="text-xs text-[#7db2ff] hover:underline"
                      >
                        Rename
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-[#a5b1cd]">
                    {formatBytes(asset.size)} · {asset.path}
                  </p>

                  <div>
                    <label className="block text-[11px] text-[#a5b1cd]">Alt Text</label>
                    <input
                      type="text"
                      value={asset.alt}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          media: prev.media.map((m) => (m.id === asset.id ? { ...m, alt: e.target.value } : m)),
                        }))
                      }
                      className="mt-0.5 w-full rounded border border-[#2b3b5e] bg-[#0c1425] px-2 py-1 text-xs text-[#e9eefb]"
                    />
                  </div>

                  {usedIn.length > 0 && (
                    <div className="rounded-lg bg-[#0c1425] p-2 text-[11px] text-[#a5b1cd]">
                      <strong className="text-[#e9eefb]">Used in:</strong> {usedIn.join(', ')}
                    </div>
                  )}
                </div>

                <div className="flex justify-between border-t border-[#243456] pt-3">
                  <a
                    href={resolveAdminPreviewUrl(asset.path, pendingPreviewMap)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#7db2ff] hover:underline"
                  >
                    Preview ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      if (usedIn.length > 0) {
                        setConfirmDelete({ asset, usedIn });
                      } else {
                        onDeleteAsset(asset);
                      }
                    }}
                    className="text-xs text-red-300 hover:text-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-red-500/40 bg-[#111a2e] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-semibold text-red-300">Asset is Currently In Use</h3>
            <p className="mt-2 text-sm text-[#a5b1cd]">
              <strong>{confirmDelete.asset.filename}</strong> is referenced by:
            </p>
            <ul className="mt-2 list-disc pl-5 text-xs text-[#e9eefb]">
              {confirmDelete.usedIn.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-[#a5b1cd]">
              Deleting it will clear or break those references unless you replace them. Are you sure?
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-[#2b3b5e] px-4 py-2 text-xs text-[#a5b1cd]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteAsset(confirmDelete.asset);
                  setConfirmDelete(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                Delete Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
