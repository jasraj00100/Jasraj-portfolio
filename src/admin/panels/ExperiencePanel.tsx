import type { ExperienceItem, PortfolioData } from '../../types/portfolio';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

export function ExperiencePanel({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}) {
  const addEntry = () => {
    const item: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: 'Data Analyst Intern',
      organization: 'Organization Name',
      type: 'Internship',
      location: 'Remote',
      startDate: 'Jun 2026',
      endDate: 'Aug 2026',
      current: false,
      description: '',
      achievements: [''],
      visible: true,
    };
    onChange((prev) => ({ ...prev, experience: [item, ...prev.experience] }));
  };

  const updateEntry = (id: string, patch: Partial<ExperienceItem>) => {
    onChange((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <div>
          <h2 className="font-display text-xl font-semibold">Experience &amp; Internships</h2>
          <p className="mt-1 text-sm text-[#a5b1cd]">
            Add internships or roles. The Experience section automatically appears on the site when visible entries exist.
          </p>
        </div>
        <button
          type="button"
          onClick={addEntry}
          className="rounded-lg bg-[#7db2ff] px-4 py-2.5 text-sm font-semibold text-[#0c1425] hover:bg-[#97c2ff]"
        >
          + Add Experience
        </button>
      </div>

      {data.experience.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2b3b5e] bg-[#111a2e]/50 p-10 text-center">
          <p className="text-sm text-[#a5b1cd]">No experience entries yet. Click "+ Add Experience" to add an internship or role.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {data.experience.map((exp) => (
            <div key={exp.id} className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-[#e9eefb]">
                  <input
                    type="checkbox"
                    checked={exp.visible !== false}
                    onChange={(e) => updateEntry(exp.id, { visible: e.target.checked })}
                    className="accent-[#7db2ff]"
                  />
                  Visible on portfolio
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, experience: prev.experience.filter((e) => e.id !== exp.id) }))
                  }
                  className="rounded-lg border border-red-500/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10"
                >
                  Remove Entry
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#a5b1cd]">Role / Title</label>
                  <input type="text" value={exp.role} onChange={(e) => updateEntry(exp.id, { role: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs text-[#a5b1cd]">Company / Organization</label>
                  <input type="text" value={exp.organization} onChange={(e) => updateEntry(exp.id, { organization: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs text-[#a5b1cd]">Type (e.g. Internship)</label>
                  <input type="text" value={exp.type} onChange={(e) => updateEntry(exp.id, { type: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs text-[#a5b1cd]">Location</label>
                  <input type="text" value={exp.location || ''} onChange={(e) => updateEntry(exp.id, { location: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs text-[#a5b1cd]">Start Date</label>
                  <input type="text" value={exp.startDate} onChange={(e) => updateEntry(exp.id, { startDate: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs text-[#a5b1cd]">End Date</label>
                  <input
                    type="text"
                    value={exp.endDate}
                    disabled={exp.current}
                    onChange={(e) => updateEntry(exp.id, { endDate: e.target.value })}
                    className={inputCls}
                  />
                  <label className="mt-1.5 flex items-center gap-2 text-xs text-[#a5b1cd]">
                    <input
                      type="checkbox"
                      checked={Boolean(exp.current)}
                      onChange={(e) => updateEntry(exp.id, { current: e.target.checked })}
                      className="accent-[#7db2ff]"
                    />
                    Currently working here
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#a5b1cd]">Description</label>
                <textarea rows={2} value={exp.description} onChange={(e) => updateEntry(exp.id, { description: e.target.value })} className={inputCls} />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs text-[#a5b1cd]">Responsibilities &amp; Achievements</label>
                  <button
                    type="button"
                    onClick={() => updateEntry(exp.id, { achievements: [...exp.achievements, ''] })}
                    className="text-xs text-[#7db2ff] hover:underline"
                  >
                    + Add Bullet
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {exp.achievements.map((a, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={a}
                        onChange={(e) => {
                          const next = [...exp.achievements];
                          next[idx] = e.target.value;
                          updateEntry(exp.id, { achievements: next });
                        }}
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateEntry(exp.id, { achievements: exp.achievements.filter((_, i) => i !== idx) })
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
          ))}
        </div>
      )}
    </div>
  );
}
