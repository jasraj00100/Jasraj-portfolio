import { useState } from 'react';
import type { MediaAsset, PortfolioData, SectionConfig } from '../../types/portfolio';
import { MediaPickerModal } from '../components/MediaPickerModal';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

export function SectionsPanel({
  data,
  pendingPreviewMap,
  onChange,
  onUploadFile,
}: {
  data: PortfolioData;
  pendingPreviewMap: Map<string, string>;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onUploadFile: (file: File) => Promise<MediaAsset | null>;
}) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [pickerSectionId, setPickerSectionId] = useState<string | null>(null);

  const addCustomSection = () => {
    const sec: SectionConfig = {
      id: `custom-${Date.now()}`,
      type: 'custom',
      navLabel: 'Custom',
      showInNav: true,
      title: 'New Section',
      lede: 'Short introduction for this section.',
      visible: true,
      customBody: 'Add your content here.',
    };
    onChange((prev) => ({ ...prev, sections: [...prev.sections, sec] }));
  };

  const handleDrop = (dropIdx: number) => {
    if (dragIdx === null || dragIdx === dropIdx) return;
    onChange((prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(dragIdx, 1);
      next.splice(dropIdx, 0, moved);
      return { ...prev, sections: next };
    });
    setDragIdx(null);
  };

  const updateSection = (id: string, patch: Partial<SectionConfig>) => {
    onChange((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <div>
          <h2 className="font-display text-xl font-semibold">Website Sections</h2>
          <p className="mt-1 text-sm text-[#a5b1cd]">
            Drag to reorder sections, toggle visibility, edit headings, or add new custom sections.
          </p>
        </div>
        <button
          type="button"
          onClick={addCustomSection}
          className="rounded-lg bg-[#7db2ff] px-4 py-2.5 text-sm font-semibold text-[#0c1425] hover:bg-[#97c2ff]"
        >
          + Add Custom Section
        </button>
      </div>

      <div className="space-y-3">
        {data.sections.map((sec, idx) => (
          <div
            key={sec.id}
            draggable
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(idx)}
            className="rounded-xl border border-[#243456] bg-[#111a2e] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="cursor-grab text-[#a5b1cd]" title="Drag to reorder">
                  ⋮⋮
                </span>
                <span className="rounded bg-[#17223a] px-2 py-0.5 text-[11px] font-medium uppercase text-[#7db2ff]">
                  {sec.type}
                </span>
                <h3 className="font-semibold text-[#e9eefb]">{sec.title}</h3>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-1.5 text-xs text-[#e9eefb]">
                  <input
                    type="checkbox"
                    checked={sec.visible}
                    onChange={(e) => updateSection(sec.id, { visible: e.target.checked })}
                    className="accent-[#7db2ff]"
                  />
                  Visible
                </label>
                <label className="flex items-center gap-1.5 text-xs text-[#a5b1cd]">
                  <input
                    type="checkbox"
                    checked={Boolean(sec.showInNav)}
                    onChange={(e) => updateSection(sec.id, { showInNav: e.target.checked })}
                    className="accent-[#f2c811]"
                  />
                  Show in Navbar
                </label>
                {sec.type === 'custom' && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        sections: prev.sections.filter((s) => s.id !== sec.id),
                      }))
                    }
                    className="rounded border border-red-500/40 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] text-[#a5b1cd]">Section Heading</label>
                <input
                  type="text"
                  value={sec.title}
                  onChange={(e) => updateSection(sec.id, { title: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#a5b1cd]">Navbar Label</label>
                <input
                  type="text"
                  value={sec.navLabel || ''}
                  onChange={(e) => updateSection(sec.id, { navLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#a5b1cd]">Subtitle / Lede</label>
                <input
                  type="text"
                  value={sec.lede || ''}
                  onChange={(e) => updateSection(sec.id, { lede: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            {sec.type === 'custom' && (
              <div className="space-y-3 border-t border-[#243456] pt-3">
                <div>
                  <label className="block text-[11px] text-[#a5b1cd]">Custom Section Body Text</label>
                  <textarea
                    rows={3}
                    value={sec.customBody || ''}
                    onChange={(e) => updateSection(sec.id, { customBody: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] text-[#a5b1cd]">Button Label (optional)</label>
                    <input
                      type="text"
                      value={sec.customCtaLabel || ''}
                      onChange={(e) => updateSection(sec.id, { customCtaLabel: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#a5b1cd]">Button URL (optional)</label>
                    <input
                      type="url"
                      value={sec.customCtaUrl || ''}
                      onChange={(e) => updateSection(sec.id, { customCtaUrl: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerSectionId(sec.id)}
                      className="rounded-lg border border-[#2b3b5e] px-3 py-2 text-xs text-[#7db2ff]"
                    >
                      {sec.customImage ? 'Change Image' : 'Attach Image'}
                    </button>
                    {sec.customImage && (
                      <button
                        type="button"
                        onClick={() => updateSection(sec.id, { customImage: '' })}
                        className="rounded-lg border border-red-500/40 px-2.5 py-2 text-xs text-red-300"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {pickerSectionId && (
        <MediaPickerModal
          media={data.media}
          pendingPreviewMap={pendingPreviewMap}
          onUploadFile={onUploadFile}
          onSelect={(asset) => {
            updateSection(pickerSectionId, { customImage: asset.path, customImageAlt: asset.alt });
            setPickerSectionId(null);
          }}
          onClose={() => setPickerSectionId(null)}
        />
      )}
    </div>
  );
}
