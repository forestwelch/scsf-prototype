import {siteMetadata} from '@/lib/site-metadata';
import FeaturedPageImage from '@/components/FeaturedPageImage';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getAllFaqs } from '@/lib/sanity.queries';
import FAQList from './FAQList';
import {getSitePage} from '@/lib/sanity.queries';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';

export const generateMetadata = siteMetadata('/faqs', {
  title: 'Frequently Asked Questions | Skating Club of San Francisco',
  description: 'Quick answers to common questions about SCSF membership, testing, competitions, and more.',
});

export default async function FAQsPage() {
  const [faqs, pageCopy] = await Promise.all([getAllFaqs(), getSitePage('/faqs')]);

  const copy = getPageEditorialCopy('/faqs', pageCopy?.editorialCopy);

  if (pageCopy?.useCustomContent && pageCopy.content?.length) return <CustomPageBody page={pageCopy} />;

  return (
    <div className="min-h-screen bg-brand-off-white">
      <div className="bg-brand-royal-blue text-white py-16">
        <Container>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{pageCopy?.title}</h1>
          <p className="text-xl text-white/80 max-w-2xl">
            {pageCopy?.description}
          </p>
        </Container>
      </div>
      <FeaturedPageImage route="/faqs" />

      <Container className="py-12 md:py-16 max-w-4xl">
        {faqs.length === 0 ? (
          <p className="text-gray-500 text-center py-12">{copy.faqsComingSoon}</p>
        ) : (
          <FAQList faqs={faqs} />
        )}

        <div className="mt-12 bg-brand-royal-blue text-white rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-2">{copy.stillHaveQuestions}</h2>
          <p className="text-white/80 mb-6">{copy.reachOutToTheClub}</p>
          <a
            href={copy.contactTheClubLink}
            className="inline-block bg-brand-golden-yellow text-brand-charcoal px-6 py-3 rounded-md font-semibold hover:bg-yellow-500 transition-colors"
          >{copy.contactTheClub} </a>
        </div>
      </Container>
      <SitePageContent route="/faqs" />
    </div>
  );
}
