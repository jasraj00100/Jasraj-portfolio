import { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useActiveSection } from '../hooks/useActiveSection';

export function Navbar() {
  const { data } = usePortfolio();
  const [open, setOpen] = useState(false);

  const navItems = data.sections.filter((s) => s.visible && s.showInNav);
  const active = useActiveSection(navItems.map((s) => s.id));

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-bg/85 backdrop-blur-md">
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#home" className="font-display text-lg font-bold tracking-tight text-fg">
          {data.profile.name}
        </a>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line text-fg md:hidden"
        >
          <span className="sr-only">Toggle navigation</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <ul className="hidden items-center gap-7 text-sm md:flex">
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`relative py-1 transition-colors ${isActive ? 'text-fg' : 'text-muted hover:text-fg'}`}
                >
                  {item.navLabel || item.title}
                  {isActive && <span aria-hidden className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-gold" />}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-bg-deep px-5 py-4 md:hidden">
          <ul className="space-y-3">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  className="block py-1 text-base text-fg/90 hover:text-gold"
                >
                  {item.navLabel || item.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
