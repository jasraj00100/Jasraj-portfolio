import type { SectionConfig } from '../types/portfolio';
import { Section } from './Section';
import { Reveal } from './Reveal';
import { ArrowUpRight } from './icons';

export function CustomSection({ section, tone = 'base' }: { section: SectionConfig; tone?: 'base' | 'deep' | 'paper' }) {
  return (
    <Section id={section.id} title={section.title} lede={section.lede} tone={tone}>
      <Reveal>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className={section.customImage ? 'lg:col-span-7' : 'lg:col-span-9'}>
            {section.customBody && (
              <div className="space-y-4 whitespace-pre-line text-base leading-relaxed text-fg/90 sm:text-lg">
                {section.customBody}
              </div>
            )}
            {section.customCtaLabel && section.customCtaUrl && (
              <a
                href={section.customCtaUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-gold px-5 py-3 text-sm font-medium text-paper-fg transition-colors hover:bg-[#ffd92e]"
              >
                {section.customCtaLabel} <ArrowUpRight width={16} height={16} />
              </a>
            )}
          </div>
          {section.customImage && (
            <div className="lg:col-span-5">
              <img
                src={section.customImage}
                alt={section.customImageAlt || section.title}
                className="w-full rounded-xl border border-line bg-panel/50 object-cover"
                loading="lazy"
              />
            </div>
          )}
        </div>
      </Reveal>
    </Section>
  );
}
