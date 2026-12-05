import { usePortfolio } from '../context/PortfolioContext';
import type { SkillItem } from '../types/portfolio';
import { Section } from './Section';
import { Reveal } from './Reveal';

const categoryTitles: Record<string, string> = {
  analytics: 'Data analytics',
  programming: 'Programming',
  tools: 'Tools',
};

function evidenceLabel(s: SkillItem, showSkillEvidence: boolean, projects: { id: string; shortName: string }[]): string | null {
  if (!showSkillEvidence || !s.evidence) return null;
  if (s.evidence === 'all') return 'Used in: all projects';
  const names = s.evidence.map((id) => projects.find((p) => p.id === id)?.shortName).filter(Boolean);
  return names.length ? `Used in: ${names.join(', ')}` : null;
}

function Tile({ skill, proof }: { skill: SkillItem; proof: string | null }) {
  return (
    <li
      className={`rounded-md border px-4 py-3 ${
        skill.highlight ? 'border-gold bg-gold/[0.12]' : 'border-line bg-panel/60'
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className={`block font-medium ${skill.highlight ? 'text-gold' : ''}`}>{skill.name}</span>
        {skill.proficiency && <span className="text-[11px] text-sky">{skill.proficiency}</span>}
      </div>
      {proof && <span className="mt-0.5 block text-xs leading-snug text-muted">{proof}</span>}
    </li>
  );
}

function PlainList({
  title,
  skills,
  showSkillEvidence,
  projects,
}: {
  title: string;
  skills: SkillItem[];
  showSkillEvidence: boolean;
  projects: { id: string; shortName: string }[];
}) {
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <ul className="mt-3 border-t border-line">
        {skills.map((s) => {
          const proof = evidenceLabel(s, showSkillEvidence, projects);
          return (
            <li key={s.id || s.name} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line py-3">
              <span>
                {s.name}
                {s.proficiency ? <span className="ml-2 text-xs text-sky">({s.proficiency})</span> : null}
              </span>
              {proof && <span className="text-xs text-muted">{proof}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Skills({
  title = 'Skills',
  lede = 'The tools I use to work with data, and the ones I use to build software around it.',
  tone = 'base',
}: {
  title?: string;
  lede?: string;
  tone?: 'base' | 'deep' | 'paper';
}) {
  const { data } = usePortfolio();
  const { skills, learningSkills, profile, projects } = data;
  const analyticsSkills = skills.filter((s) => s.category === 'analytics');
  const otherCategories = Array.from(new Set(skills.map((s) => s.category))).filter((c) => c !== 'analytics');

  return (
    <Section id="skills" title={title} lede={lede} tone={tone}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
        <Reveal className="min-w-0 lg:col-span-7">
          <h3 className="text-xl font-semibold tracking-tight">{categoryTitles.analytics}</h3>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {analyticsSkills.map((s) => (
              <Tile key={s.id || s.name} skill={s} proof={evidenceLabel(s, profile.showSkillEvidence, projects)} />
            ))}
          </ul>
          {learningSkills.length > 0 && (
            <div className="mt-10 border-t border-line pt-6">
              <h3 className="text-lg font-semibold tracking-tight">Currently learning</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {learningSkills.map((l) => (
                  <li key={l} className="rounded-full border border-dashed border-sky/60 px-3 py-1 text-sm text-sky">
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Reveal>

        <Reveal className="min-w-0 space-y-10 lg:col-span-5" delay={80}>
          {otherCategories.map((cat) => (
            <PlainList
              key={cat}
              title={categoryTitles[cat] || cat}
              skills={skills.filter((s) => s.category === cat)}
              showSkillEvidence={profile.showSkillEvidence}
              projects={projects}
            />
          ))}
        </Reveal>
      </div>
    </Section>
  );
}
