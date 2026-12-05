import { useState } from 'react';
import type { MediaAsset } from '../../types/portfolio';
import { formatBytes, resolveAdminPreviewUrl } from '../fileValidation';

export function MediaPickerModal({
  media,
  pendingPreviewMap,
  acceptPdf = false,
  onUploadFile,
  onSelect,
  onClose,
}: {
  media: MediaAsset[];
  pendingPreviewMap: Map<string, string>;
  acceptPdf?: boolean;
  onUploadFile: (file: File) => Promise<MediaAsset | null>;
  onSelect: (asset: MediaAsset) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);

  const items = media.filter((m) => {
    const isPdf = m.mimeType === 'application/pdf';
    if (!acceptPdf && isPdf) return false;
    return m.filename.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl border border-[#2b3b5e] bg-[#111a2e] shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#243456] px-6 py-4">
          <h3 className="font-display text-lg font-semibold">Select or Upload Media</h3>
          <div className="flex items-center gap-3">
            <label className="cursor-pointer rounded-lg bg-[#7db2ff] px-3.5 py-2 text-xs font-semibold text-[#0c1425] hover:bg-[#97c2ff]">
              {uploading ? 'Uploading…' : '+ Upload New'}
              <input
                type="file"
                accept={acceptPdf ? 'image/jpeg,image/png,image/webp,image/svg+xml,.pdf' : 'image/jpeg,image/png,image/webp,image/svg+xml'}
                className="hidden"
                disabled={uploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  const created = await onUploadFile(file);
                  setUploading(false);
                  if (created) onSelect(created);
                }}
              />
            </label>
            <button type="button" onClick={onClose} className="rounded-lg border border-[#2b3b5e] px-3 py-1.5 text-xs text-[#a5b1cd] hover:text-white">
              Close
            </button>
          </div>
        </div>

        <div className="border-b border-[#243456] px-6 py-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename…"
            className="w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 overflow-y-auto p-6 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#2b3b5e] bg-[#0c1425] text-left transition hover:border-[#7db2ff]"
            >
              <div className="aspect-video w-full overflow-hidden bg-[#17223a]">
                {item.mimeType === 'application/pdf' ? (
                  <div className="flex h-full items-center justify-center text-xs font-semibold text-[#f2c811]">PDF</div>
                ) : (
                  <img
                    src={resolveAdminPreviewUrl(item.path, pendingPreviewMap)}
                    alt={item.alt || item.filename}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                )}
              </div>
              <div className="p-2.5">
                <p className="truncate text-xs font-medium text-[#e9eefb]">{item.filename}</p>
                <p className="mt-0.5 text-[11px] text-[#a5b1cd]">{formatBytes(item.size)}</p>
              </div>
            </button>
          ))}
          {items.length === 0 && (
            <p className="col-span-full py-8 text-center text-sm text-[#a5b1cd]">No matching media files found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
