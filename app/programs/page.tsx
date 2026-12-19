import ExternalResourceLink from '@/components/ExternalResourceLink';
import OrderedPageSections from '@/components/OrderedPageSections';
import {siteMetadata} from '@/lib/site-metadata';
import ContentCards from '@/components/ContentCards';
import {legacyCardGroups} from '@/lib/content-cards';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import Link from 'next/link';
import { getSiteSettings, getSitePage } from '@/lib/sanity.queries';
import SitePageFrame from '@/components/SitePageFrame';

export const generateMetadata = siteMetadata('/programs', {
  title: 'Programs | Skating Club of San Francisco',
  description: 'SCSF programs including Ice Theatre, Tremors performance team, skating tests, and competitions.',
});

export default async function ProgramsPage() {
  const [settings, pageCopy] = await Promise.all([getSiteSettings(), getSitePage('/programs')]);
  const emsUrl = settings.emsUrl;
  const copy = getPageEditorialCopy('/programs', pageCopy?.editorialCopy);
  const preview = await isVisualPreview();
  const legacy = legacyCardGroups('/programs', copy, pageCopy ?? {});
  const teams = pageCopy?.cardGroups?.teams ?? legacy.teams ?? {};
  const skateSf = pageCopy?.cardGroups?.skateSf ?? legacy.skateSf ?? {};
  const testTypes = pageCopy?.cardGroups?.testTypes ?? legacy.testTypes ?? {};

  return (
    <SitePageFrame route="/programs" page={pageCopy}>

      {/* Jump Nav */}
      <div className="bg-white border-b border-gray-200 lg:sticky top-16 z-40">
        <Container>
          <nav className="flex flex-wrap gap-x-5 py-1 text-sm font-medium">
            {[
              { label: copy.teamsShortcut, href: copy.teamsShortcutUrl },
              { label: copy.testsShortcut, href: copy.testsShortcutUrl },
              { label: copy.competitionsShortcut, href: copy.competitionsShortcutUrl },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex items-center min-h-11 text-brand-royal-blue hover:text-brand-bridge-orange transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </Container>
      </div>

      <Container className="py-12 md:py-16 space-y-20">

        <OrderedPageSections order={pageCopy?.programsSectionOrder} sections={{
          "teams": (<section id="teams">
            {teams.heading && <h2 className="mb-8 text-3xl font-bold text-brand-charcoal">{teams.heading}</h2>}
            <ContentCards group={teams} id="teams" documentId={pageCopy?._id} preview={preview} />
          </section>),
          "tests": (<section id="tests">
            <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{copy.testsTests}</h2>
            <div className="bg-white rounded-lg shadow-sm p-8">
              <p className="text-gray-600 mb-6 text-lg">{copy.testsScsfHostsOfficialUsFigure} </p>

              <div className="mb-8">
                <ContentCards group={testTypes} id="testTypes" documentId={pageCopy?._id} preview={preview} />
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href={copy.testsViewUpcomingTestSessionsLink}
                  className="inline-flex items-center justify-center gap-2 bg-brand-golden-yellow text-brand-charcoal px-5 py-3 rounded-md font-semibold hover:bg-yellow-500 transition-colors"
                >{copy.testsViewUpcomingTestSessions} </Link>
                <Link
                  href={copy.testsTestsPassedRecordLink}
                  className="inline-flex items-center justify-center gap-2 border-2 border-brand-royal-blue text-brand-royal-blue px-5 py-3 rounded-md font-semibold hover:bg-brand-royal-blue hover:text-white transition-colors"
                >{copy.testsTestsPassedRecord} </Link>
              </div>
            </div>
          </section>),
          "competitions": (<section id="competitions">
            <h2 className="text-3xl font-bold text-brand-charcoal mb-6">{copy.competitionsCompetitions}</h2>

            <div className="mb-6">
              <ContentCards group={skateSf} id="skateSf" documentId={pageCopy?._id} preview={preview} />
            </div>

            {/* Other Competitions */}
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h3 className="text-xl font-semibold text-brand-charcoal mb-4">{copy.competitionsRegionalNationalCompetitions}</h3>
              <p className="text-gray-600 mb-4">{copy.competitionsScsfMembersCompeteAtRegional} </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {[
                  [emsUrl, copy.competitionsEntryeezeCompetitionRegistration],
                  [copy.competitionsUsfsCompetitionInfoLink, copy.competitionsUsfsCompetitionInfo],
                ].map(([href, label], index) => (
                  <ExternalResourceLink key={index} href={href} iconClass="size-3"
                    className="flex items-center gap-2 text-brand-bridge-orange hover:underline">
                    {label}
                  </ExternalResourceLink>
                ))}
              </div>
            </div>
          </section>),
         }} />

      </Container>
    </SitePageFrame>
  );
}
