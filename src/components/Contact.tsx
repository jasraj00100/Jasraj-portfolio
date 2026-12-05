import { usePortfolio } from '../context/PortfolioContext';
import { Section } from './Section';
import { Reveal } from './Reveal';
import { ArrowUpRight, DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon, PinIcon } from './icons';

const btn = 'inline-flex items-center gap-2 rounded-md px-5 py-3 text-sm font-medium transition-colors';

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === 'email') return <MailIcon width={15} height={15} />;
  if (platform === 'github') return <GitHubIcon width={15} height={15} />;
  if (platform === 'linkedin') return <LinkedInIcon width={15} height={15} />;
  return <ArrowUpRight width={15} height={15} />;
}

export function Contact({
  title = 'Contact',
  lede,
  tone = 'base',
}: {
  title?: string;
  lede?: string;
  tone?: 'base' | 'deep' | 'paper';
}) {
  const { data } = usePortfolio();
  const { profile, socialLinks, settings } = data;
  const visibleLinks = socialLinks.filter((s) => s.visible);

  return (
    <Section
      id="contact"
      title={title}
      lede={lede || settings.contactLede}
      tone={tone}
    >
      <Reveal>
        <div className="flex flex-wrap gap-3">
          {profile.email ? (
            <a href={`mailto:${profile.email}`} className={`${btn} bg-gold text-paper-fg hover:bg-[#ffd92e]`}>
              <MailIcon /> Email me
            </a>
          ) : (
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" className={`${btn} bg-gold text-paper-fg hover:bg-[#ffd92e]`}>
              <GitHubIcon /> Find me on GitHub
            </a>
          )}
          {profile.email && profile.githubUrl && (
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" className={`${btn} border border-line bg-panel/60 hover:border-sky/60`}>
              <GitHubIcon /> GitHub
            </a>
          )}
          {profile.resumeUrl && (
            <a href={profile.resumeUrl} className={`${btn} border border-line bg-panel/60 hover:border-sky/60`}>
              <DownloadIcon /> Resume
            </a>
          )}
        </div>

        <dl className="mt-12 grid max-w-4xl gap-x-10 border-t border-line sm:grid-cols-3 lg:grid-cols-4">
          {visibleLinks.map((link) => (
            <div key={link.id} className="border-b border-line py-4 sm:border-b-0">
              <dt className="flex items-center gap-2 text-sm text-muted">
                <PlatformIcon platform={link.platform} /> {link.label}
              </dt>
              <dd className="mt-1 break-all">
                <a
                  className="underline decoration-line underline-offset-4 hover:decoration-gold"
                  href={link.url}
                  target={link.platform === 'email' ? undefined : '_blank'}
                  rel={link.platform === 'email' ? undefined : 'noopener noreferrer'}
                >
                  {link.displayText || link.url}
                </a>
              </dd>
            </div>
          ))}

          {profile.location && (
            <div className="py-4">
              <dt className="flex items-center gap-2 text-sm text-muted"><PinIcon width={15} height={15} /> Location</dt>
              <dd className="mt-1">{profile.location}</dd>
            </div>
          )}
        </dl>
      </Reveal>
    </Section>
  );
}
