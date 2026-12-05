import type { PortfolioData } from '../../types/portfolio';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

export function AboutPanel({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}) {
  const { about } = data;

  const updateAbout = (patch: Partial<PortfolioData['about']>) => {
    onChange((prev) => ({ ...prev, about: { ...prev.about, ...patch } }));
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-5">
        <h2 className="font-display text-xl font-semibold">About Me</h2>
        <div className="max-w-md">
          <label className="block text-xs font-medium text-[#a5b1cd]">Section Heading</label>
          <input
            type="text"
            value={about.heading}
            onChange={(e) => updateAbout({ heading: e.target.value })}
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#a5b1cd]">Career Objective</label>
          <input
            type="text"
            value={about.careerObjective}
            onChange={(e) => updateAbout({ careerObjective: e.target.value })}
            className={inputCls}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#a5b1cd]">Introduction &amp; Description Paragraphs</label>
            <button
              type="button"
              onClick={() => updateAbout({ paragraphs: [...about.paragraphs, ''] })}
              className="rounded-lg border border-[#2b3b5e] px-3 py-1 text-xs text-[#7db2ff] hover:bg-[#17223a]"
            >
              + Add Paragraph
            </button>
          </div>
          {about.paragraphs.map((p, idx) => (
            <div key={idx} className="flex gap-2">
              <textarea
                rows={3}
                value={p}
                onChange={(e) => {
                  const next = [...about.paragraphs];
                  next[idx] = e.target.value;
                  updateAbout({ paragraphs: next });
                }}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => updateAbout({ paragraphs: about.paragraphs.filter((_, i) => i !== idx) })}
                className="mt-1 h-9 rounded-lg border border-red-500/40 px-2.5 text-xs text-red-300 hover:bg-red-500/10"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">Key Facts Sidebar</h3>
            <p className="text-xs text-[#a5b1cd]">Displayed alongside your About Me paragraphs.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateAbout({
                facts: [...about.facts, { id: `fact-${Date.now()}`, label: 'Label', value: 'Description' }],
              })
            }
            className="rounded-lg bg-[#7db2ff] px-3.5 py-1.5 text-xs font-semibold text-[#0c1425] hover:bg-[#97c2ff]"
          >
            + Add Fact
          </button>
        </div>

        <div className="space-y-3">
          {about.facts.map((fact, idx) => (
            <div key={fact.id} className="grid gap-3 rounded-xl border border-[#243456] bg-[#0c1425] p-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label className="block text-[11px] text-[#a5b1cd]">Label</label>
                <input
                  type="text"
                  value={fact.label}
                  onChange={(e) => {
                    const next = [...about.facts];
                    next[idx] = { ...fact, label: e.target.value };
                    updateAbout({ facts: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-7">
                <label className="block text-[11px] text-[#a5b1cd]">Value</label>
                <input
                  type="text"
                  value={fact.value}
                  onChange={(e) => {
                    const next = [...about.facts];
                    next[idx] = { ...fact, value: e.target.value };
                    updateAbout({ facts: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div className="flex items-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => updateAbout({ facts: about.facts.filter((f) => f.id !== fact.id) })}
                  className="w-full rounded-lg border border-red-500/40 py-2 text-xs text-red-300 hover:bg-red-500/10"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
