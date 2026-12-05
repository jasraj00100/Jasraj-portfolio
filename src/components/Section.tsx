import type { ReactNode } from 'react';
import { Reveal } from './Reveal';
import { usePortfolio } from '../context/PortfolioContext';

type Props = {
  id: string;
  title: string;
  lede?: ReactNode;
  tone?: 'base' | 'deep' | 'paper';
  children: ReactNode;
};

const tones = {
  base: 'bg-bg text-fg',
  deep: 'bg-bg-deep text-fg',
  paper: 'on-paper bg-paper text-paper-fg',
};

export function Section({ id, title, lede, tone = 'base', children }: Props) {
  const paper = tone === 'paper';
  const { visualEditMode, onSelectSection } = usePortfolio();

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      onClick={
        visualEditMode && onSelectSection
          ? (e) => {
              e.stopPropagation();
              onSelectSection(id);
            }
          : undefined
      }
      className={`${tones[tone]} ${
        visualEditMode
          ? 'group/edit relative cursor-pointer transition-shadow hover:ring-2 hover:ring-inset hover:ring-sky'
          : ''
      }`}
    >
      {visualEditMode && (
        <span className="pointer-events-none absolute right-4 top-4 z-30 hidden rounded-full bg-sky px-3 py-1 text-xs font-semibold text-paper-fg shadow-lg group-hover/edit:inline-flex">
          Click to edit "{title}"
        </span>
      )}
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <Reveal className="max-w-2xl">
          <h2 id={`${id}-title`} className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h2>
          {lede && (
            <p className={`mt-4 text-base leading-relaxed sm:text-lg ${paper ? 'text-paper-muted' : 'text-muted'}`}>
              {lede}
            </p>
          )}
        </Reveal>
        <div className="mt-10 md:mt-14">{children}</div>
      </div>
    </section>
  );
}
