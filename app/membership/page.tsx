import OrderedPageSections from '@/components/OrderedPageSections';
import {siteMetadata} from '@/lib/site-metadata';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import Link from 'next/link';
import { getAllMembershipCategories, getSitePage } from '@/lib/sanity.queries';
import SitePageHeader from '@/components/SitePageHeader';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';
import MembershipCategories from './MembershipCategories';

export const generateMetadata = siteMetadata('/membership', {
  title: 'Membership | Skating Club of San Francisco',
  description: 'Join or renew your SCSF membership. Home Club, Introductory, Associate, Parent, Coach, and more — all categories and fees listed here.',
});

const policyAnchors: Record<string, string> = {
  '/volunteer-commitment': 'volunteer',
  '/code-of-conduct': 'conduct',
  '/skatesafe-statement': 'skatesafe',
};

export default async function MembershipPage() {
  const [categories, pageCopy] = await Promise.all([
    getAllMembershipCategories(),
    getSitePage('/membership'),
  ]);

  const copy = getPageEditorialCopy('/membership', pageCopy?.editorialCopy);
  const entryEezeUrl = pageCopy?.membershipEntryEezeUrl;
  const renewalParagraphs = pageCopy?.membershipRenewalParagraphs ?? [];
  const renewalChecklist = pageCopy?.membershipRenewalChecklist ?? [];
  const infoSections = pageCopy?.membershipInfoSections ?? [];
  const newsletterArchiveUrl = pageCopy?.membershipNewsletterArchiveUrl;
  const questionButtonUrl = pageCopy?.membershipQuestionButtonUrl;

  if (pageCopy?.useCustomContent && pageCopy.content?.length) return <CustomPageBody page={pageCopy} />;

  return (
    <div className="min-h-screen bg-brand-off-white">
      <SitePageHeader route="/membership">
          <div className="flex flex-wrap items-center gap-4 mt-6">
            <a href={copy.categoriesButtonUrl}
              className="border-2 border-white/60 text-white max-w-full px-6 py-3 rounded-md font-semibold hover:bg-white/10 transition-colors">
              {pageCopy?.membershipCategoriesButtonLabel}
            </a>
            <a href={entryEezeUrl} target="_blank" rel="noopener noreferrer"
              className="bg-brand-golden-yellow text-brand-charcoal max-w-full px-6 py-3 rounded-md font-bold hover:bg-yellow-400 transition-colors">
              {pageCopy?.membershipJoinButtonLabel}
            </a>
          </div>
      </SitePageHeader>

      <Container className="py-12 md:py-16 space-y-14">

        {/* Renewal notice */}
        <OrderedPageSections order={pageCopy?.membershipSectionOrder} sections={{
          "join": (<section id="join" className="bg-white rounded-lg shadow-sm p-[clamp(16px,calc(48px-1rem),32px)]">
            <h2 className="text-2xl font-bold text-brand-charcoal mb-4">{pageCopy?.membershipRenewalTitle}</h2>
            <div className="text-gray-700 space-y-4">
              {renewalParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              <div className="bg-brand-golden-yellow/10 border border-brand-golden-yellow/40 rounded-lg p-4">
                <p className="font-semibold text-brand-charcoal mb-2">{pageCopy?.membershipRenewalChecklistHeading}</p>
                <ul className="text-sm space-y-1.5">
                  {renewalChecklist.map((item, index) => (
                    <li key={`${index}-${item}`} className="flex items-start gap-2">
                      <span className="text-brand-golden-yellow font-bold shrink-0">·</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              <a href={entryEezeUrl} target="_blank" rel="noopener noreferrer"
                className="inline-block min-w-0 max-w-full [overflow-wrap:anywhere] text-center bg-brand-royal-blue text-white px-[clamp(8px,calc(40px-1rem),24px)] py-3 rounded-md font-semibold hover:bg-brand-sky-blue transition-colors">
                {pageCopy?.membershipRenewalButtonLabel}
              </a>
              <Link href={newsletterArchiveUrl}
                className="inline-block min-w-0 max-w-full [overflow-wrap:anywhere] text-center border-2 border-brand-royal-blue text-brand-royal-blue px-[clamp(8px,calc(40px-1rem),24px)] py-3 rounded-md font-semibold hover:bg-brand-royal-blue hover:text-white transition-colors">
                {pageCopy?.membershipNewsletterButtonLabel}
              </Link>
            </div>
          </section>),
          "categories": (<section id="categories" className="scroll-mt-24">
            <h2 className="text-3xl font-bold text-brand-charcoal mb-2">{pageCopy?.membershipCategoriesTitle}</h2>
            <p className="text-gray-600 mb-8">
              {pageCopy?.membershipCategoriesIntro}
            </p>

            <MembershipCategories
              categories={categories}
              mostCommon={copy.mostCommon}
              categoryListLabel={copy.categoryListLabel}
              noCategories={copy.noCategories}
              addCategories={copy.addCategories}
            />

            <p className="text-sm text-gray-500 mt-4">
              {pageCopy?.membershipTransferNotice}
            </p>
          </section>),
          "policies": (<section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {infoSections.map((section) => (
              <div key={section._key} id={Object.values(policyAnchors).includes(section._key) ? section._key : policyAnchors[section.linkUrl ?? ''] ?? section._key} className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-brand-charcoal mb-3">{section.title}</h2>
                {section.text && <p className="text-gray-700 text-sm leading-relaxed mb-4">{section.text}</p>}
                {section.linkLabel && section.linkUrl && (
                  section.linkUrl.startsWith('http')
                    ? <a href={section.linkUrl} target="_blank" rel="noopener noreferrer" className="text-brand-bridge-orange hover:underline font-medium text-sm">{section.linkLabel}</a>
                    : <Link href={section.linkUrl} className="text-brand-bridge-orange hover:underline font-medium text-sm">{section.linkLabel}</Link>
                )}
              </div>
            ))}
          </section>),
          "contact": (<section className="bg-brand-royal-blue text-white rounded-lg p-[clamp(16px,calc(48px-1rem),32px)] text-center">
            <h2 className="text-2xl font-bold mb-3">{pageCopy?.membershipQuestionHeading}</h2>
            <p className="text-white/80 mb-6">{pageCopy?.membershipQuestionText}</p>
            <Link href={questionButtonUrl}
              className="inline-block max-w-full [overflow-wrap:anywhere] bg-brand-golden-yellow text-brand-charcoal px-[clamp(16px,calc(48px-1rem),32px)] py-3 rounded-md font-bold hover:bg-yellow-400 transition-colors">
              {pageCopy?.membershipQuestionButtonLabel}
            </Link>
          </section>),
         }} />

      </Container>
      <SitePageContent route="/membership" />
    </div>
  );
}
