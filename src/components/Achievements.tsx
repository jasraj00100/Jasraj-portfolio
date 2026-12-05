import { usePortfolio } from '../context/PortfolioContext';
import { Section } from './Section';
import { Reveal } from './Reveal';

export function Achievements({
  title = 'Education and achievements',
  tone = 'base',
}: {
  title?: string;
  tone?: 'base' | 'deep' | 'paper';
}) {
  const { data } = usePortfolio();
  const educationList = data.education.filter((e) => e.visible !== false);

  return (
    <Section id="achievements" title={title} tone={tone}>
      <div className="grid gap-12 md:grid-cols-2 md:gap-16">
        <Reveal>
          <h3 className="text-lg font-semibold tracking-tight">Education</h3>
          <div className="mt-3 space-y-6 border-t border-line pt-5">
            {educationList.map((edu) => (
              <div key={edu.id} className="border-b border-line pb-5 last:border-b-0 last:pb-0">
                <p className="text-lg font-medium leading-snug">{edu.school}</p>
                <p className="mt-1 text-fg/90">{edu.degree}</p>
                <p className="mt-3 flex flex-wrap gap-x-4 text-sm text-muted">
                  <span>{edu.years}</span>
                  {edu.status && <span>{edu.status}</span>}
                </p>
                {edu.description && <p className="mt-2 text-sm text-muted">{edu.description}</p>}
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h3 className="text-lg font-semibold tracking-tight">Achievements</h3>
          <ul className="mt-3 border-t border-line">
            {data.achievements.map((a) => (
              <li key={a.id || a.title} className="flex gap-5 border-b border-line py-5">
                <span className="w-24 shrink-0 font-display text-xl font-semibold leading-snug text-gold">{a.place}</span>
                <span>
                  <span className="block leading-snug">{a.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{a.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}

export function Learning({
  title = 'Currently learning',
  lede = 'Where my practice hours are going right now.',
  tone = 'deep',
}: {
  title?: string;
  lede?: string;
  tone?: 'base' | 'deep' | 'paper';
}) {
  const { data } = usePortfolio();

  return (
    <Section id="learning" title={title} tone={tone} lede={lede}>
      <Reveal>
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.learning.map((l) => (
            <li key={l.id || l.title} className="border-t border-sky/50 pt-4">
              <h3 className="font-semibold tracking-tight">{l.title}</h3>
              <p className="mt-1 text-sm text-muted">{l.text}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
