import { useState } from 'react';
import type { PortfolioData, SkillItem } from '../../types/portfolio';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

export function SkillsPanel({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}) {
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('analytics');
  const [newProficiency, setNewProficiency] = useState('');
  const [newLearning, setNewLearning] = useState('');

  const categories = Array.from(new Set(['analytics', 'programming', 'tools', ...data.skills.map((s) => s.category)]));

  const addSkill = () => {
    if (!newName.trim()) return;
    const skill: SkillItem = {
      id: `sk-${Date.now()}`,
      name: newName.trim(),
      category: newCategory.trim() || 'analytics',
      proficiency: newProficiency.trim() || undefined,
    };
    onChange((prev) => ({ ...prev, skills: [...prev.skills, skill] }));
    setNewName('');
    setNewProficiency('');
  };

  const moveSkill = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= data.skills.length) return;
    onChange((prev) => {
      const next = [...prev.skills];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, skills: next };
    });
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold">Skills</h2>
            <p className="mt-1 text-sm text-[#a5b1cd]">Add, edit, categorize, reorder, and highlight skills.</p>
          </div>
          <label className="flex items-center gap-2 text-xs text-[#e9eefb]">
            <input
              type="checkbox"
              checked={data.profile.showSkillEvidence}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, profile: { ...prev.profile, showSkillEvidence: e.target.checked } }))
              }
              className="accent-[#7db2ff]"
            />
            Show "Used in: project" labels
          </label>
        </div>

        <div className="mt-5 grid gap-3 rounded-xl border border-[#243456] bg-[#0c1425] p-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="block text-[11px] text-[#a5b1cd]">Skill Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. SQL"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[11px] text-[#a5b1cd]">Category</label>
            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className={inputCls}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[11px] text-[#a5b1cd]">Proficiency Label (optional)</label>
            <input
              type="text"
              value={newProficiency}
              onChange={(e) => setNewProficiency(e.target.value)}
              placeholder="e.g. Intermediate"
              className={inputCls}
            />
          </div>
          <div className="flex items-end sm:col-span-2">
            <button
              type="button"
              onClick={addSkill}
              className="w-full rounded-lg bg-[#7db2ff] py-2 text-sm font-semibold text-[#0c1425] hover:bg-[#97c2ff]"
            >
              + Add Skill
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          {data.skills.map((skill, idx) => (
            <div key={skill.id} className="grid items-center gap-3 rounded-xl border border-[#243456] bg-[#0c1425] p-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={skill.name}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      skills: prev.skills.map((s) => (s.id === skill.id ? { ...s, name: e.target.value } : s)),
                    }))
                  }
                  className="w-full rounded border border-[#2b3b5e] bg-[#111a2e] px-2.5 py-1.5 text-sm text-[#e9eefb]"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={skill.category}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      skills: prev.skills.map((s) => (s.id === skill.id ? { ...s, category: e.target.value } : s)),
                    }))
                  }
                  className="w-full rounded border border-[#2b3b5e] bg-[#111a2e] px-2.5 py-1.5 text-xs text-[#e9eefb]"
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={skill.proficiency || ''}
                  placeholder="Proficiency (optional)"
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      skills: prev.skills.map((s) =>
                        s.id === skill.id ? { ...s, proficiency: e.target.value || undefined } : s,
                      ),
                    }))
                  }
                  className="w-full rounded border border-[#2b3b5e] bg-[#111a2e] px-2.5 py-1.5 text-xs text-[#e9eefb]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 sm:col-span-3">
                <label className="flex items-center gap-1 text-xs text-[#f2c811]">
                  <input
                    type="checkbox"
                    checked={Boolean(skill.highlight)}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        skills: prev.skills.map((s) => (s.id === skill.id ? { ...s, highlight: e.target.checked } : s)),
                      }))
                    }
                    className="accent-[#f2c811]"
                  />
                  Highlight
                </label>
                <button
                  type="button"
                  onClick={() => moveSkill(idx, -1)}
                  className="rounded border border-[#2b3b5e] px-2 py-1 text-xs text-[#a5b1cd] hover:text-white"
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveSkill(idx, 1)}
                  className="rounded border border-[#2b3b5e] px-2 py-1 text-xs text-[#a5b1cd] hover:text-white"
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, skills: prev.skills.filter((s) => s.id !== skill.id) }))
                  }
                  className="rounded border border-red-500/40 px-2 py-1 text-xs text-red-300 hover:bg-red-500/10"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <h3 className="font-display text-lg font-semibold">Currently Learning (Skills Pills)</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {data.learningSkills.map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-2 rounded-full border border-[#7db2ff]/50 bg-[#0c1425] px-3 py-1 text-xs text-[#7db2ff]">
              {item}
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    learningSkills: prev.learningSkills.filter((_, i) => i !== idx),
                  }))
                }
                className="hover:text-red-300"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="mt-3 flex max-w-sm gap-2">
          <input
            type="text"
            value={newLearning}
            onChange={(e) => setNewLearning(e.target.value)}
            placeholder="Add topic (e.g. dbt)"
            className="w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-1.5 text-sm text-[#e9eefb]"
          />
          <button
            type="button"
            onClick={() => {
              if (!newLearning.trim()) return;
              onChange((prev) => ({ ...prev, learningSkills: [...prev.learningSkills, newLearning.trim()] }));
              setNewLearning('');
            }}
            className="rounded-lg bg-[#1e2c4a] px-3 py-1.5 text-xs font-medium text-[#e9eefb]"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
