'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { siteLinks as links } from '@/components/site-links';

// One floating bar for every screen size, with every page link always visible:
// on narrow windows the links wrap onto extra lines instead of hiding behind a menu.
export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null); // href of the link whose menu is open
  const touched = useRef(false); // the last press was a finger: no hover, so the first tap opens the menu instead of the page
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href) || (href === '/team' && /^\/(pi|alumni)/.test(pathname)) || (href === '/contact' && pathname.startsWith('/join'));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Do not lose the keyboard position with the closing menu
      const inMenu = document.activeElement?.closest('[data-menu]');
      if (inMenu) inMenu.parentElement?.querySelector('a')?.focus();
      setOpen(null);
    };
    const onPress = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-has-menu]')) setOpen(null); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPress);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onPress); };
  }, [open]);

  return (
    <nav
      aria-label="Main"
      // Own transition layer, so the bar stays crisp above the page cross-fade
      style={{ viewTransitionName: 'site-nav' }}
      className="fixed top-2 lg:top-3 inset-x-2 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-max z-50 rounded-xl bg-surface/95 border border-line px-1.5 lg:px-3 py-1 lg:py-1.5 flex items-center gap-1 text-[13px] lg:text-sm"
    >
      <Link href="/" className="flex items-center p-1 rounded-lg shrink-0" aria-label="Raman's Research Lab, home">
        <img src="/images/lab-logo-hex-96.webp" alt="" width={28} height={32} className="w-7 h-8 shrink-0 min-w-7" />
      </Link>

      <div className="flex-1 min-w-0 flex flex-wrap items-center justify-center lg:justify-start gap-x-0.5">
        {links.map(({ href, label, menu }) => {
          const active = isActive(href);
          const expanded = open === href;
          return (
            <div
              key={href}
              className="sm:relative" // on phones the menu hangs from the whole bar, so it stays inside the screen
              {...(menu && {
                'data-has-menu': '',
                onPointerDown: (e: React.PointerEvent) => { touched.current = e.pointerType !== 'mouse'; },
                onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') setOpen(href); },
                onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') setOpen(null); },
                onFocus: (e: React.FocusEvent) => { if (e.target.matches(':focus-visible')) setOpen(href); },
                onBlur: (e: React.FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null); },
              })}
            >
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                aria-expanded={menu ? expanded : undefined}
                onClick={(e) => {
                  if (menu && touched.current) { e.preventDefault(); setOpen(expanded ? null : href); } else setOpen(null);
                  touched.current = false;
                }}
                className={`relative flex items-center px-[5px] sm:px-2 lg:px-3 py-1.5 lg:py-2 rounded-lg whitespace-nowrap transition-colors ${
                  active ? 'text-accent' : 'text-foreground hover:bg-raised'
                }`}
              >
                {label}
                {menu && <ChevronDown size={14} aria-hidden="true" className={`ml-0.5 sm:ml-1 -mr-1 transition-transform duration-(--dur-fast) ${expanded ? 'rotate-180' : ''}`} />}
                {/* Underline is its own element so it can slide to the next page's link during a page transition */}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-[5px] sm:inset-x-2 lg:inset-x-3 bottom-0.5 lg:bottom-1 h-0.5 rounded-full bg-accent"
                    style={{ viewTransitionName: 'nav-underline' }}
                  />
                )}
              </Link>
              {menu && expanded && (
                // The padding bridges the gap to the bar, so the menu stays open on the way down
                <div data-menu className="absolute top-full right-0 pt-2 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 sm:pt-3">
                  <ul className="swap-in w-max rounded-xl border border-line bg-surface p-1.5 shadow-lg">
                    {menu.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} onClick={() => setOpen(null)} aria-current={pathname === item.href ? 'page' : undefined} className="block rounded-lg px-4 py-2.5 text-foreground transition-colors hover:bg-raised aria-[current]:text-accent">{item.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
        {/* Theme toggle flows with the links so phones fit them on two lines */}
        <span className="hidden lg:block w-px h-5 bg-line mx-1" aria-hidden="true"></span>
        <span className="shrink-0"><ThemeToggle /></span>
      </div>
    </nav>
  );
}
