'use client';

import Link from 'next/link';
import {useRef, useState} from 'react';
import {stegaClean} from 'next-sanity';
import { resolveNavHref, type NavItem, type NavLink } from '@/lib/website-navigation';

function isExternal(href: string) {
  return href.startsWith('http://') || href.startsWith('https://');
}

export default function HeaderNav({items, labels}: {
  items: NavItem[];
  labels: {mobileMenuLabel?: string; mobileMenuAccessibleLabel?: string; desktopNavigationLabel?: string; mobileNavigationLabel?: string};
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const menuButton = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }

  const toggleDropdown = (label: string) => {
    setOpenDropdown((prev) => (prev === label ? null : label));
  };

  const renderChildLink = (child: NavLink, onClick?: () => void) => {
    const href = resolveNavHref(child);
    const external = child.openInNewTab ?? isExternal(href);
    return (
      <Link
        key={child._key}
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        onClick={onClick}
        className="flex items-center justify-between px-[12px] py-2 min-h-11 text-base hover:bg-brand-off-white hover:text-brand-royal-blue transition-colors"
      >
        {child.label}
        {external && (
          <svg className="w-3 h-3 text-gray-400 shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        )}
      </Link>
    );
  };

  return (
    <div className="contents" onKeyDown={(event) => {
      if (event.key !== 'Escape' || !mobileMenuOpen) return;
      closeMenu();
      menuButton.current?.focus();
    }}>
      {/* Desktop Navigation */}
      <nav aria-label={stegaClean(labels.desktopNavigationLabel)} className="hidden lg:flex items-center gap-0.5">
        {items.map((item) => {
          const href = resolveNavHref(item);
          const hasChildren = !!item.children?.length;

          if (item.highlightButton) {
            return (
              <Link
                key={item._key}
                href={href}
                target={item.openInNewTab ? '_blank' : undefined}
                rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                className="ml-1 px-4 py-2 bg-brand-golden-yellow text-brand-charcoal rounded-md font-semibold text-sm hover:bg-yellow-400 transition-colors"
              >
                {item.label}
              </Link>
            );
          }

          return (
            <div key={item._key} className="relative group">
              {hasChildren ? (
                <>
                  <Link
                    href={href}
                    className="flex items-center gap-1 px-3 py-2 rounded-md hover:bg-white/10 transition-colors text-sm font-medium"
                  >
                    {item.label}
                    <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </Link>
                  <div className="absolute right-0 top-full w-56 bg-white text-brand-charcoal rounded-md shadow-lg
                                  opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-150 z-50">
                    <div className="py-1.5">
                      {item.children!.map((child) => renderChildLink(child))}
                    </div>
                  </div>
                </>
              ) : (
                <Link
                  href={href}
                  target={item.openInNewTab ? '_blank' : undefined}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  className="px-3 py-2 rounded-md hover:bg-white/10 transition-colors text-sm font-medium"
                >
                  {item.label}
                </Link>
              )}
            </div>
          );
        })}
      </nav>

      {/* Mobile: Hamburger */}
      <div className="lg:hidden flex min-w-0 items-center gap-2">
        <button
          ref={menuButton}
          type="button"
          onClick={() => mobileMenuOpen ? closeMenu() : setMobileMenuOpen(true)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          className="min-h-11 flex items-center gap-2 px-2 text-sm font-semibold rounded-md border border-white/50 hover:bg-white/10"
          aria-label={stegaClean(labels.mobileMenuAccessibleLabel)}
        >
          <span>{labels.mobileMenuLabel}</span>
          <svg aria-hidden="true" className="size-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      <nav
        id="mobile-navigation"
        aria-label={stegaClean(labels.mobileNavigationLabel)}
        hidden={!mobileMenuOpen}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain border-t border-white/20 bg-brand-royal-blue px-[10px] py-3 shadow-lg lg:hidden"
      >
        {mobileMenuOpen && items.map((item) => {
          const href = resolveNavHref(item);
          const expanded = openDropdown === item._key;
          const submenuId = `mobile-submenu-${item._key}`;

          return (
            <div key={item._key}>
              <div className="flex items-stretch border-b border-white/20">
                <Link
                  href={href}
                  target={item.openInNewTab ? '_blank' : undefined}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  onClick={closeMenu}
                  className={item.highlightButton
                    ? 'mt-2 min-w-0 flex-1 rounded-md bg-brand-golden-yellow px-4 py-3 text-center text-sm font-semibold text-brand-charcoal'
                    : 'min-w-0 flex-1 rounded-md px-[10px] py-3 text-base font-medium hover:bg-white/10'}
                >
                  {item.label}
                </Link>
                {!!item.children?.length && (
                  <button
                    type="button"
                    aria-label={`${stegaClean(item.label)} submenu`}
                    aria-expanded={expanded}
                    aria-controls={submenuId}
                    onClick={() => toggleDropdown(item._key)}
                    className="flex size-[48px] shrink-0 items-center justify-center rounded-md hover:bg-white/10"
                  >
                    <svg aria-hidden="true" className={`size-4 ${expanded ? 'rotate-180' : ''}`}
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                )}
              </div>
              {!!item.children?.length && (
                <div id={submenuId} className="pb-1 pl-[12px]" hidden={!expanded}>
                  {item.children.map((child) => renderChildLink(child, closeMenu))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
