import { usePortfolio } from '../context/PortfolioContext';
import { Section } from './Section';
import { Reveal } from './Reveal';

export function Experience({
  title = 'Experience',
  lede = 'Internships, roles and hands-on experience.',
  tone = 'base',
}: {
  title?: string;
  lede?: string;
  tone?: 'base' | 'deep' | 'paper';
}) {
  const { data } = usePortfolio();
  const visible = data.experience.filter((e) => e.visible !== false);

  if (visible.length === 0) return null;

  return (
    <Section id="experience" title={title} lede={lede} tone={tone}>
      <div className="space-y-6">
        {visible.map((exp, idx) => (
          <Reveal key={exp.id} delay={idx * 60}>
            <article className="rounded-xl border border-line bg-panel/70 p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-gold">{exp.type || 'Experience'}</p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{exp.role}</h3>
                  <p className="mt-0.5 text-fg/90">
                    {exp.organization}
                    {exp.location ? <span className="text-muted"> · {exp.location}</span> : null}
                  </p>
                </div>
                <p className="text-sm text-muted">
                  {exp.startDate} — {exp.current ? 'Present' : exp.endDate}
                </p>
              </div>
              {exp.description && <p className="mt-4 max-w-[65ch] leading-relaxed text-muted">{exp.description}</p>}
              {exp.achievements.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {exp.achievements.map((a) => (
                    <li key={a} className="flex gap-3 text-[0.95rem] leading-relaxed text-fg/90">
                      <span aria-hidden className="mt-2.5 h-1 w-3 shrink-0 rounded-full bg-gold" />
                      {a}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
