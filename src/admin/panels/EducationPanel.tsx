import type { EducationItem, PortfolioData } from '../../types/portfolio';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

export function EducationPanel({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}) {
  const addEducation = () => {
    const item: EducationItem = {
      id: `edu-${Date.now()}`,
      school: 'Institution Name',
      degree: 'Degree / Program',
      years: '2025–2029',
      status: '',
      description: '',
      visible: true,
    };
    onChange((prev) => ({ ...prev, education: [...prev.education, item] }));
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold">Education</h2>
            <p className="text-sm text-[#a5b1cd]">Manage institutions, degrees, dates, and descriptions.</p>
          </div>
          <button
            type="button"
            onClick={addEducation}
            className="rounded-lg bg-[#7db2ff] px-4 py-2 text-xs font-semibold text-[#0c1425]"
          >
            + Add Education
          </button>
        </div>

        <div className="space-y-4">
          {data.education.map((edu, idx) => (
            <div key={edu.id} className="rounded-xl border border-[#243456] bg-[#0c1425] p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-xs font-medium text-[#7db2ff]">Entry #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, education: prev.education.filter((e) => e.id !== edu.id) }))
                  }
                  className="text-xs text-red-300 hover:underline"
                >
                  Delete
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] text-[#a5b1cd]">Institution</label>
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((x) => (x.id === edu.id ? { ...x, school: e.target.value } : x)),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#a5b1cd]">Degree</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((x) => (x.id === edu.id ? { ...x, degree: e.target.value } : x)),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#a5b1cd]">Years</label>
                  <input
                    type="text"
                    value={edu.years}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((x) => (x.id === edu.id ? { ...x, years: e.target.value } : x)),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#a5b1cd]">Status</label>
                  <input
                    type="text"
                    value={edu.status}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((x) => (x.id === edu.id ? { ...x, status: e.target.value } : x)),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#a5b1cd]">Description (optional)</label>
                <textarea
                  rows={2}
                  value={edu.description || ''}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      education: prev.education.map((x) => (x.id === edu.id ? { ...x, description: e.target.value } : x)),
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">Achievements</h3>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                achievements: [
                  ...prev.achievements,
                  { id: `ach-${Date.now()}`, place: 'Award', title: 'Achievement Title', detail: '' },
                ],
              }))
            }
            className="rounded-lg border border-[#2b3b5e] px-3 py-1.5 text-xs text-[#7db2ff]"
          >
            + Add Achievement
          </button>
        </div>

        {data.achievements.map((a) => (
          <div key={a.id} className="grid gap-3 rounded-xl border border-[#243456] bg-[#0c1425] p-4 sm:grid-cols-12">
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-[#a5b1cd]">Badge / Place</label>
              <input
                type="text"
                value={a.place}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    achievements: prev.achievements.map((x) => (x.id === a.id ? { ...x, place: e.target.value } : x)),
                  }))
                }
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] text-[#a5b1cd]">Title</label>
              <input
                type="text"
                value={a.title}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    achievements: prev.achievements.map((x) => (x.id === a.id ? { ...x, title: e.target.value } : x)),
                  }))
                }
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-[11px] text-[#a5b1cd]">Detail</label>
              <input
                type="text"
                value={a.detail}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    achievements: prev.achievements.map((x) => (x.id === a.id ? { ...x, detail: e.target.value } : x)),
                  }))
                }
                className={inputCls}
              />
            </div>
            <div className="flex items-end sm:col-span-1">
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, achievements: prev.achievements.filter((x) => x.id !== a.id) }))
                }
                className="w-full rounded-lg border border-red-500/40 py-2 text-xs text-red-300"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
