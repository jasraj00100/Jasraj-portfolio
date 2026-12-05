import { usePortfolio } from '../context/PortfolioContext';

export function Footer() {
  const { data } = usePortfolio();
  const { profile, settings } = data;
  return (
    <footer className="border-t border-line bg-bg-deep">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-muted sm:px-8">
        <p>© {new Date().getFullYear()} {profile.fullName || profile.name}</p>
        <p>{settings.footerNote || 'Built with React, TypeScript and Tailwind CSS.'}</p>
      </div>
    </footer>
  );
}
