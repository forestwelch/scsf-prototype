import {siteMetadata} from '@/lib/site-metadata';
import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getAllTestsPassed, getSitePage } from '@/lib/sanity.queries';
import SitePageHeader from '@/components/SitePageHeader';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';
import TestsPassedClient from './TestsPassedClient';

export const generateMetadata = siteMetadata('/tests-passed', {
  title: 'Tests Passed | Skating Club of San Francisco',
  description: 'Records of skating tests passed by SCSF members, organized by year and discipline.',
});

export default async function TestsPassedPage() {
  const [tests, page] = await Promise.all([getAllTestsPassed(), getSitePage('/tests-passed')]);
  const pageField = fieldMarker(await isVisualPreview(), 'sitePage', page?._id);
  const photos = page?.photos ?? [];
  const copy = getPageEditorialCopy('/tests-passed', page?.editorialCopy);

  if (page?.useCustomContent && page.content?.length) return <CustomPageBody page={page} />;

  return (
    <div className="min-h-screen bg-brand-off-white">
      {/* Page Header */}
      <SitePageHeader route="/tests-passed" />

      {photos.length > 0 && (
        <Container className="pt-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-label={copy.photosLabel}>
            {photos.map((photo) => photo.asset?.url && (
              <figure key={photo._key} className="overflow-hidden rounded-lg bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img data-sanity={pageField?.(['photos', {_key: photo._key}])} src={photo.asset.url} alt={photo.alt || ''} className="w-full h-64 object-cover" />
                {photo.caption && <figcaption className="p-3 text-sm text-gray-600">{photo.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </Container>
      )}
      <SitePageContent route="/tests-passed" />

      <div id="test-records" className="scroll-mt-24">
      {tests.length === 0 ? (
        <Container className="py-12">
          <div className="bg-white rounded-lg shadow-sm p-12 text-center text-gray-500">
            {copy.noTestRecords}
          </div>
        </Container>
      ) : (
        <TestsPassedClient tests={tests} copy={copy} />
      )}
      </div>
    </div>
  );
}
