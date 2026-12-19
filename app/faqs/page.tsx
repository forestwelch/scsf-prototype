import {siteMetadata} from '@/lib/site-metadata';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getAllFaqs } from '@/lib/sanity.queries';
import FAQList from './FAQList';
import {getSitePage} from '@/lib/sanity.queries';
import SitePageFrame from '@/components/SitePageFrame';

export const generateMetadata = siteMetadata('/faqs', {
  title: 'Frequently Asked Questions | Skating Club of San Francisco',
  description: 'Quick answers to common questions about SCSF membership, testing, competitions, and more.',
});

export default async function FAQsPage() {
  const [faqs, pageCopy] = await Promise.all([getAllFaqs(), getSitePage('/faqs')]);

  const copy = getPageEditorialCopy('/faqs', pageCopy?.editorialCopy);

  return (
    <SitePageFrame route="/faqs" page={pageCopy}>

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
    </SitePageFrame>
  );
}
