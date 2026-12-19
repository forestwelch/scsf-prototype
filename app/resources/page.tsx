import OrderedPageSections from '@/components/OrderedPageSections';
import {siteMetadata} from '@/lib/site-metadata';
import {stegaClean} from 'next-sanity';
import FeaturedPageImage from '@/components/FeaturedPageImage';
import ContentCards from '@/components/ContentCards';
import {legacyCardGroups} from '@/lib/content-cards';
import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getAllCoaches, getSiteSettings, getSitePage } from '@/lib/sanity.queries';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';
import Image from 'next/image';
import { urlFor } from '@/lib/sanity.image';
import Link from 'next/link';

export const generateMetadata = siteMetadata('/resources', {
  title: 'Club Resources | Skating Club of San Francisco',
  description: 'Resources for SCSF members: coaches, testing information, ice time, competition resources, and more.',
});

export default async function ResourcesPage() {
  const [coaches, settings, pageCopy] = await Promise.all([getAllCoaches(), getSiteSettings(), getSitePage('/resources')]);

  const venue   = settings.venueName;
  const vStreet = settings.venueStreet;
  const vCity   = settings.venueCityStateZip;
  const vPhone  = settings.venuePhone;
  const entryEezeUrl = settings.entryEezeUrl;
  const emsUrl  = settings.emsUrl;

  const preview = await isVisualPreview();
  const copy = getPageEditorialCopy('/resources', pageCopy?.editorialCopy);
  const benefits = copy.iceTimeMemberBenefitsIncludeReducedFreestyle;
  const memberBenefits = stegaClean(benefits) === 'Member benefits include reduced freestyle session rates and priority booking for test sessions.'
    ? 'Member benefits include priority booking for test sessions.'
    : benefits;
  const coachField = (id: string) => fieldMarker(preview, 'coach', id)?.('name');
  const support = pageCopy?.cardGroups?.support ?? legacyCardGroups('/resources', copy, pageCopy ?? {}).support ?? {};

  if (pageCopy?.useCustomContent && pageCopy.content?.length) return <CustomPageBody page={pageCopy} />;

  return (
    <div className="min-h-screen bg-brand-off-white">
      {/* Page Header */}
      <div className="bg-brand-royal-blue text-white py-16">
        <Container>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{pageCopy?.title}</h1>
          <p className="text-xl text-white/80 max-w-2xl">
            {pageCopy?.description}
          </p>
        </Container>
      </div>
      <FeaturedPageImage route="/resources" />

      {/* Jump Nav */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
        <Container>
          <nav aria-label="Resource sections" className="flex flex-wrap gap-x-6 gap-y-1 py-2 text-sm font-medium">
            {[
              { label: copy.supportShortcut, href: copy.supportShortcutUrl },
              { label: copy.competitionShortcut, href: copy.competitionShortcutUrl },
              { label: copy.testingShortcut, href: copy.testingShortcutUrl },
              { label: copy.coachesShortcut, href: copy.coachesShortcutUrl },
              { label: copy.iceShortcut, href: copy.iceShortcutUrl },
              { label: copy.jacketsShortcut, href: copy.jacketsShortcutUrl },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-sm text-brand-royal-blue transition-colors hover:text-brand-bridge-orange focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bridge-orange"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </Container>
      </div>

      <Container className="py-12 md:py-16 space-y-20">

        <OrderedPageSections order={pageCopy?.resourcesSectionOrder} sections={{
          "support": (<section id="support" className="scroll-mt-44 md:scroll-mt-32">
            {support.heading && <h2 className="mb-6 text-3xl font-bold text-brand-charcoal">{support.heading}</h2>}
            <ContentCards group={support} id="support" documentId={pageCopy?._id} preview={preview} />
          </section>),
          "competition": (<section id="competition" className="scroll-mt-44 md:scroll-mt-32">
            <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{copy.competitionCompetitionResources}</h2>
            <div className="bg-white rounded-lg shadow-sm p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold text-brand-charcoal mb-3">{copy.competitionRegistrationPlatforms}</h3>
                  <ul className="space-y-3">
                    <li>
                      <a
                        href={entryEezeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-brand-bridge-orange hover:underline font-medium"
                      >{copy.competitionEntryeezePortal} <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                      <p className="text-sm text-gray-600 mt-1">{copy.competitionRegisterForScsfHostedCompetitions}</p>
                    </li>
                    <li>
                      <a
                        href={emsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-brand-bridge-orange hover:underline font-medium"
                      >{copy.competitionEmsUsFigureSkating} <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                      <p className="text-sm text-gray-600 mt-1">{copy.competitionOfficialUsfsEventManagementSystem}</p>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-brand-charcoal mb-3">{copy.competitionHelpfulLinks}</h3>
                  <ul className="space-y-3">
                    <li>
                      <a
                        href={copy.competitionUsFigureSkatingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-brand-bridge-orange hover:underline font-medium"
                      >{copy.competitionUsFigureSkating} <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                      <p className="text-sm text-gray-600 mt-1">{copy.competitionRulesRegulationsAndResources}</p>
                    </li>
                    <li>
                      <a
                        href={copy.competitionSk8stuffLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-brand-bridge-orange hover:underline font-medium"
                      >{copy.competitionSk8stuff} <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                      <p className="text-sm text-gray-600 mt-1">{copy.competitionCompetitionSchedulesAndResults}</p>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>),
          "testing": (<section id="testing" className="scroll-mt-44 md:scroll-mt-32">
            <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{copy.testingTesting}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-semibold text-brand-charcoal mb-3">{copy.testingAboutTesting}</h3>
                <p className="text-gray-600 mb-4">{copy.testingScsfHostsMultipleTestSessions} </p>
                <p className="text-gray-600">{copy.testingCheckTheEventsCalendarFor} </p>
                <Link
                  href={copy.testingViewUpcomingTestSessionsLink}
                  className="inline-block mt-4 text-brand-bridge-orange hover:underline font-medium"
                >{copy.testingViewUpcomingTestSessions} </Link>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-semibold text-brand-charcoal mb-3">{copy.testingTestsPassed}</h3>
                <p className="text-gray-600 mb-4">{copy.testingCongratulationsToAllSkatersWho} </p>
                <Link
                  href={copy.testingViewTestsPassedRecordLink}
                  className="inline-flex items-center gap-2 bg-brand-golden-yellow text-brand-charcoal px-4 py-2 rounded-md font-semibold hover:bg-yellow-500 transition-colors"
                >{copy.testingViewTestsPassedRecord} </Link>
              </div>
            </div>
          </section>),
          "coaches": (<section id="coaches" className="scroll-mt-44 md:scroll-mt-32">
            <h2 className="text-3xl font-bold text-brand-charcoal mb-2">{copy.coachesScsfCoaches}</h2>
            <p className="text-gray-600 mb-8">{copy.coachesOurCoachingStaffRepresentsDecades} </p>

            {coaches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {coaches.map((coach) => (
                  <div key={coach._id} id={`coach-${coach._id}`} className="scroll-mt-24 bg-white rounded-lg shadow-sm p-6">
                    {coach.photo && (
                      <div className="relative w-20 h-20 rounded-full overflow-hidden mb-4 bg-brand-sky-blue/20">
                        <Image
                          data-sanity={fieldMarker(preview, 'coach', coach._id)?.('photo')}
                          src={urlFor(coach.photo).width(80).height(80).fit('crop').url()}
                          alt={coach.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    {!coach.photo && (
                      <div className="w-20 h-20 rounded-full bg-brand-sky-blue/20 flex items-center justify-center mb-4">
                        <span className="text-2xl font-bold text-brand-royal-blue">
                          {coach.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <h3 data-sanity={coachField(coach._id)} className="text-xl font-semibold text-brand-charcoal mb-1">{coach.name}</h3>
                    {coach.specialties && coach.specialties.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {coach.specialties.map((s) => (
                          <span
                            key={s}
                            className="text-xs bg-brand-sky-blue/10 text-brand-royal-blue px-2 py-1 rounded-full"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                    {coach.email && (
                      <a
                        href={`mailto:${coach.email}`}
                        className="text-sm text-brand-bridge-orange hover:underline block"
                      >
                        {coach.email}
                      </a>
                    )}
                    {coach.phone && (
                      <a
                        href={`tel:${coach.phone}`}
                        className="text-sm text-gray-600 block mt-1"
                      >
                        {coach.phone}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm p-8">
                <p className="text-gray-600 mb-4">{copy.coachesViewTheFullCoachDirectory} </p>
                <Link
                  href={copy.coachesScsfCoachesDirectoryLink}
                  className="inline-block bg-brand-royal-blue text-white px-5 py-2.5 rounded-md font-semibold hover:bg-brand-sky-blue transition-colors"
                >{copy.coachesScsfCoachesDirectory} </Link>
              </div>
            )}
          </section>),
          "ice-time": (<section id="ice-time" className="scroll-mt-44 md:scroll-mt-32">
            <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{copy.iceTimeIceTime}</h2>
            <div className="bg-white rounded-lg shadow-sm p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold text-brand-charcoal mb-3">{venue}</h3>
                  <address className="not-italic text-gray-600 space-y-1">
                    <p>{vStreet}</p>
                    <p>{vCity}</p>
                    <p className="mt-2">
                      <a href={`tel:${vPhone.replace(/\D/g,'')}`} className="text-brand-bridge-orange hover:underline">
                        {vPhone}
                      </a>
                    </p>
                  </address>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(`${vStreet}, ${vCity}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-4 text-brand-bridge-orange hover:underline font-medium text-sm"
                  >{copy.iceTimeGetDirections} <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-brand-charcoal mb-3">{copy.iceTimeFreestyleIceSessions}</h3>
                  <p className="text-gray-600">{copy.iceTimeScsfMembersHaveAccessTo} </p>
                  <p className="text-gray-600 mt-3">{memberBenefits} </p>
                </div>
              </div>
            </div>
          </section>),
          "jackets": (<section id="jackets" className="scroll-mt-44 md:scroll-mt-32">
            <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{copy.jacketsOrderClubJackets}</h2>
            <div className="bg-white rounded-lg shadow-sm p-8">
              <p className="text-gray-600 mb-6">{copy.jacketsShowYourScsfPrideWith} </p>
              <div className="bg-brand-off-white rounded-lg p-6">
                <p className="text-sm text-gray-500">{copy.jacketsToPlaceAJacketOrder} </p>
              </div>
            </div>
          </section>),
         }} />

      </Container>
      <SitePageContent route="/resources" />
    </div>
  );
}
