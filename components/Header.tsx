import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {urlFor} from '@/sanity/lib/image';
import Image from 'next/image';
import Link from 'next/link';
import Container from './Container';
import HeaderNav from './HeaderNav';
import { getNavigation, getSiteSettings } from '@/lib/sanity.queries';

export default async function Header() {
  const [navItems, settings] = await Promise.all([getNavigation(), getSiteSettings()]);

  const settingsField = fieldMarker(await isVisualPreview(), 'siteSettings', settings._id);

  const logoUrl = settings.headerLogo?.asset
    ? urlFor(settings.headerLogo).width(160).height(160).fit('max').url()
    : settings.headerLogoUrl;

  return (
    <header id="website-menu" className="sticky top-0 z-50 bg-brand-royal-blue text-white shadow-md">
      <Container>
        <div className="@container flex items-center justify-between min-h-16 gap-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <div className="relative shrink-0 w-10 h-10 flex items-center justify-center" data-sanity={settingsField?.('headerLogo')}>
              {logoUrl && <Image
                src={logoUrl}
                unoptimized
                alt={settings.headerLogoAlt}
                width={40}
                height={40}
                className="size-10 object-contain"
              />}
            </div>
            <span className="club-name hidden @min-[18rem]:block text-base sm:text-lg xl:text-xl">
              {settings.headerTitle}<br />
              <span className="text-white">{settings.headerSubtitle}</span>
            </span>
          </Link>

          <HeaderNav items={navItems} labels={{
            mobileMenuLabel: settings.mobileMenuLabel,
            mobileMenuAccessibleLabel: settings.mobileMenuAccessibleLabel,
            desktopNavigationLabel: settings.desktopNavigationLabel,
            mobileNavigationLabel: settings.mobileNavigationLabel,
          }} />
        </div>
      </Container>
    </header>
  );
}
