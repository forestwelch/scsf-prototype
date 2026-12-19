import {siteMetadata} from '@/lib/site-metadata';
import FeaturedPageImage from '@/components/FeaturedPageImage';
import {Fragment} from 'react';
import PagePhoto from '@/components/PagePhoto';
import {PortableText} from '@portabletext/react';
import {defaultAboutLayout, type AboutSectionId} from '@/lib/page-layout';
import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import Link from 'next/link';
import { getAllBoardMembers, getSiteSettings } from '@/lib/sanity.queries';
import {getSitePage} from '@/lib/sanity.queries';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';

export const generateMetadata = siteMetadata('/about', {
  title: 'About Us | Skating Club of San Francisco',
  description: 'The Skating Club of San Francisco is dedicated to the promotion of the sport of figure skating. Founded in 1932, we support skaters of all levels.',
});

export default async function AboutPage() {
  const [board, settings, pageCopy] = await Promise.all([
    getAllBoardMembers(),
    getSiteSettings(),
    getSitePage('/about'),
  ]);

  const copy = getPageEditorialCopy('/about', pageCopy?.editorialCopy);
  const poBox    = settings.poBox;
  const mailCity = settings.mailingCityStateZip;
  const venue    = settings.venueName;
  const vStreet  = settings.venueStreet;
  const vCity    = settings.venueCityStateZip;
  const vPhone   = settings.venuePhone;

  const layout = pageCopy?.aboutSections ?? defaultAboutLayout;
  const field = fieldMarker(await isVisualPreview(), 'sitePage', pageCopy?._id);
  const shortcuts: Record<AboutSectionId, [string, string]> = {
    mission: [copy.missionShortcut, copy.missionShortcutUrl],
    members: [copy.membersShortcut, copy.membersShortcutUrl],
    programs: [copy.programsShortcut, copy.programsShortcutUrl],
    history: [copy.historyShortcut, copy.historyShortcutUrl],
    board: [copy.contactsShortcut, copy.contactsShortcutUrl],
  };
  const existingSections: Record<AboutSectionId, React.ReactNode> = {
    mission: (
      <section id="mission" className="max-w-[75ch]">
        <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{pageCopy?.aboutMissionHeading}</h2>
        <div className="bg-white rounded-lg shadow-sm p-8">
          <p className="text-xl font-semibold text-brand-royal-blue mb-4">
            {pageCopy?.aboutMissionIntro}
          </p>
          {(pageCopy?.aboutMissionParagraphs ?? []).map((paragraph, index) => (
            <p key={index} className="text-gray-700 leading-relaxed [&:not(:last-child)]:mb-4">{paragraph}</p>
          ))}
        </div>
      </section>
    ),
    members: (
      <section id="members">
        <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{pageCopy?.aboutMembersHeading}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(pageCopy?.aboutMemberCards ?? []).map(({_key, title, body}) => (
            <div key={_key} className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-semibold text-brand-charcoal mb-3">{title}</h3>
              <p className="text-gray-700 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>
    ),
    programs: (
      <section id="programs">
        <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{pageCopy?.aboutProgramsHeading}</h2>
        <div className="bg-white rounded-lg shadow-sm p-8">
          <p className="text-gray-700 leading-relaxed mb-6">
            {pageCopy?.aboutProgramsIntro}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(pageCopy?.aboutProgramLinks ?? []).map((program) => (
              <Link key={program._key} href={program.href}
                className="block p-4 rounded-lg border border-gray-200 hover:border-brand-royal-blue hover:shadow-sm transition-all group">
                <h3 className="font-semibold text-brand-charcoal group-hover:text-brand-royal-blue mb-1">{program.label}</h3>
                <p className="text-sm text-gray-600">{program.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ),
    history: (
      <section id="history" className="max-w-[75ch]">
        <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{pageCopy?.aboutHistoryHeading}</h2>
        <div className="bg-white rounded-lg shadow-sm p-5 sm:p-8">
          {(pageCopy?.aboutHistorySections ?? []).map((section) => (
            <section key={section._key} className="not-first:mt-6 not-first:border-t not-first:border-gray-200 not-first:pt-6">
              <h3 className="text-xl font-semibold text-brand-charcoal mb-3">{section.title}</h3>
              <div className="flex flex-col gap-3">
                {section.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-gray-700 leading-relaxed">
                    {paragraph.replaceAll('{venue}', venue).replaceAll('{vStreet}', vStreet)}
                  </p>
                ))}
                {section.photo && (
                  <PagePhoto image={section.photo} marker={field?.(['aboutHistorySections', {_key: section._key}, 'photo'])} />
                )}
              </div>
            </section>
          ))}
          {pageCopy?.aboutHistoryCredit && (
            <p className="mt-6 border-t border-gray-200 pt-4 text-sm text-gray-600 italic">{pageCopy.aboutHistoryCredit}</p>
          )}
        </div>
      </section>
    ),
    board: (
      <section id="board">
        <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{pageCopy?.aboutBoardHeading}</h2>

        {board.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {board.map((member) => (
              <div key={member._id} id={`board-member-${member._id}`} className="scroll-mt-24 bg-white rounded-lg shadow-sm p-6">
                <h3 className="font-semibold text-brand-charcoal text-lg">{member.name}</h3>
                <p className="text-brand-royal-blue text-sm font-medium mt-1">{member.role}</p>
                {member.bio && <p className="text-gray-600 text-sm mt-3">{member.bio}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
            <p className="text-gray-600 mb-2">{copy.emptyBoardTitle}</p>
            <p className="text-sm text-gray-500">{copy.emptyBoardText}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-semibold text-brand-charcoal mb-2">{pageCopy?.aboutMailingHeading}</h3>
              <address className="not-italic text-gray-700 text-sm">
                {settings.orgName}<br />
                {poBox}<br />
                {mailCity}
              </address>
            </div>
            <div>
              <h3 className="font-semibold text-brand-charcoal mb-2">{pageCopy?.aboutRinkHeading}</h3>
              <address className="not-italic text-gray-700 text-sm">
                {venue}<br />
                {vStreet}<br />
                {vCity}<br />
                {vPhone}
              </address>
            </div>
          </div>
          <Link href={pageCopy?.aboutContactUrl}
            className="inline-block bg-brand-royal-blue text-white px-6 py-3 rounded-md font-semibold hover:bg-brand-sky-blue transition-colors">
            {pageCopy?.aboutContactLabel}
          </Link>
        </div>
      </section>
    ),
  };

  if (pageCopy?.useCustomContent && pageCopy.content?.length) return <CustomPageBody page={pageCopy} />;

  return (
    <div className="min-h-screen bg-brand-off-white">
      <div className="bg-brand-royal-blue text-white py-16">
        <Container>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{pageCopy?.title}</h1>
          <p className="text-xl text-white/80 max-w-2xl">
            {pageCopy?.description}
          </p>
          <nav className="flex flex-wrap gap-4 mt-6 text-sm">
            {layout.map((item) => {
              if (item._type !== 'aboutSection') return null;
              const [label, href] = shortcuts[item.section] ?? [];
              if (!href || !label) return null;
              return (
                <a key={item._key} href={href} className="text-white/70 hover:text-brand-golden-yellow transition-colors">
                  {label}
                </a>
              );
            })}
          </nav>
        </Container>
      </div>
      <FeaturedPageImage route="/about" />

      <Container className="py-12 md:py-16 space-y-16">
        {layout.map((section) => {
          if (section._type === 'aboutSection') {
            return <Fragment key={section._key}>{existingSections[section.section]}</Fragment>;
          }
          if (section._type === 'image') {
            return <PagePhoto key={section._key} image={section} marker={field?.(['aboutSections', {_key: section._key}])} />;
          }
          return (
            <section key={section._key} className="editable-rich-text">
              {section.heading && <h2>{section.heading}</h2>}
              {section.body && <PortableText value={section.body} />}
            </section>
          );
        })}
      </Container>
      <SitePageContent route="/about" />
    </div>
  );
}
