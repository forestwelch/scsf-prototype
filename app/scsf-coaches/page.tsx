import {siteMetadata} from '@/lib/site-metadata';
import FeaturedPageImage from '@/components/FeaturedPageImage';
import {getCoachTableFields} from '@/lib/coach-table-fields';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getAllCoaches, getSitePage } from '@/lib/sanity.queries';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';
import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';

export const generateMetadata = siteMetadata('/scsf-coaches', {
  title: 'SCSF Coaches | Skating Club of San Francisco',
  description: 'Coaches who are current members of the Skating Club of San Francisco, including disciplines, PSA ratings, and contact information.',
});

export default async function ScsfCoachesPage() {
  const [coaches, pageCopy, preview] = await Promise.all([
    getAllCoaches(),
    getSitePage('/scsf-coaches'),
    isVisualPreview(),
  ]);

  const copy = getPageEditorialCopy('/scsf-coaches', pageCopy?.editorialCopy);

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
      <FeaturedPageImage route="/scsf-coaches" />

      <Container className="py-12 md:py-16 space-y-12">

        {/* Policy intro */}
        <section className="bg-white rounded-lg shadow-sm p-8 prose prose-gray max-w-none">
          <p>
            {copy.complianceIntro}{' '}
            <a href={copy.wwwUsfigureskatingOrgLink} target="_blank" rel="noopener noreferrer"
              className="text-brand-bridge-orange hover:underline">{copy.wwwUsfigureskatingOrg}</a>.
          </p>
          <p>{copy.scsfRequiresAndExpectsEach} </p>
          <div className="bg-brand-off-white rounded-lg p-5 mt-4 not-prose">
            <p className="font-semibold text-brand-charcoal mb-3 text-sm">{copy.complianceRequirements}</p>
            <ul className="text-sm text-gray-700 space-y-1">
              {[copy.requirement1, copy.requirement2, copy.requirement3, copy.requirement4, copy.requirement5, copy.requirement6].map(r => (
                <li key={r} className="flex items-start gap-2">
                  <span className="text-brand-golden-yellow font-bold shrink-0 mt-0.5">·</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Discipline key */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-bold text-brand-charcoal mb-3">{copy.disciplineKey}</h2>
          <p className="text-sm text-gray-600">
            <strong>{copy.disciplines}</strong> {copy.disciplineText}
          </p>
          <p className="text-sm text-gray-600 mt-2">
            <strong>{copy.psaRatings}</strong> {copy.ratingText}
          </p>
        </section>

        {/* Coach table */}
        {coaches.length > 0 ? (
          <section>
            <h2 className="text-2xl font-bold text-brand-charcoal mb-6">
              {copy.memberHeading} ({coaches.length})
            </h2>
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-brand-royal-blue text-white text-left">
                      <th className="px-4 py-3 font-semibold">{copy.nameColumn}</th>
                      <th className="px-4 py-3 font-semibold">{copy.disciplinesColumn}</th>
                      <th className="px-4 py-3 font-semibold hidden md:table-cell">{copy.rinkColumn}</th>
                      <th className="px-4 py-3 font-semibold hidden lg:table-cell">{copy.ratingsColumn}</th>
                      <th className="px-4 py-3 font-semibold">{copy.contactColumn}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coaches.map((coach, i) => {
                      const {rink, psaRatings: ratings} = getCoachTableFields(coach);
                      const field = fieldMarker(preview, 'coach', coach._id);

                      return (
                        <tr key={coach._id}
                          className={`border-t border-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                          <td className="px-4 py-3 font-medium text-brand-charcoal">{coach.name}</td>
                          <td className="px-4 py-3 text-gray-700">
                            <div className="flex flex-wrap gap-1">
                              {(coach.specialties ?? []).map((s: string) => (
                                <span key={s}
                                  className="inline-block bg-brand-sky-blue/10 text-brand-royal-blue text-xs px-1.5 py-0.5 rounded">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td data-sanity={field?.(coach.rink ? 'rink' : 'bio')}
                            className="px-4 py-3 text-gray-600 hidden md:table-cell">{rink}</td>
                          <td data-sanity={field?.(coach.psaRatings ? 'psaRatings' : 'bio')}
                            className="px-4 py-3 text-gray-600 hidden lg:table-cell">{ratings}</td>
                          <td className="px-4 py-3">
                            {coach.email ? (
                              <a href={`mailto:${coach.email}`}
                                className="text-brand-bridge-orange hover:underline break-all">
                                {coach.email}
                              </a>
                            ) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-10 text-center text-gray-500">
            {copy.noCoaches}
          </div>
        )}

      </Container>
      <SitePageContent route="/scsf-coaches" />
    </div>
  );
}
