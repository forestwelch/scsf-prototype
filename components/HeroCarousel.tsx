'use client';

import Image, {getImageProps} from 'next/image';
import Link from 'next/link';
import {stegaClean} from 'next-sanity';
import {useState} from 'react';
import {fieldMarker} from '@/sanity/lib/field-marker';
import Container from './Container';
import type {HeroSlide, SitePage} from '@/lib/sanity.queries';
import {homePageDefaults} from '@/lib/home-page-defaults';
import {useIsPreviewEmbedded} from './VisualEditingFrame';

type SpotlightSlide = Omit<HeroSlide, 'backgroundImage'> & {mobileImageUrl?: string};
type SpotlightCopy = Pick<SitePage,
  'homeSlidesLabel' | 'homePreviousSlideLabel' | 'homeNextSlideLabel' |
  'homeSlideLabel' | 'homeSlideFallbackLabel' | 'homeSlideFallbackUrl'
>;

type HeroCarouselProps = {
  slides: SpotlightSlide[];
  page: SpotlightCopy | null;
  preview: boolean;
};

const controlClass = 'flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-golden-yellow';

export default function HeroCarousel({slides, page, preview}: HeroCarouselProps) {
  const [selectedId, setSelectedId] = useState<string>();
  const isEmbedded = useIsPreviewEmbedded();

  const activeIndex = Math.max(0, slides.findIndex(({_id}) => _id === selectedId));
  const slide = slides[activeIndex];
  if (!slide) return null;

  const selectAdjacentSlide = (direction: -1 | 1) => {
    const index = (activeIndex + direction + slides.length) % slides.length;
    setSelectedId(slides[index]._id);
  };

  const slideField = fieldMarker(preview, 'heroSlide', slide._id);
  const imageAlt = slide.imageAlt ?? slide.headline;
  const mobileImage = slide.mobileImageUrl && getImageProps({
    src: slide.mobileImageUrl,
    alt: imageAlt,
    sizes: '100vw',
    fill: true,
    unoptimized: preview,
  }).props;
  const hasPhoto = slides.some(item => item.imageUrl);
  const hasAction = slides.some(item => item.ctaLabel && item.ctaHref);
  const sharedAction = page?.homeSlideFallbackUrl && page.homeSlideFallbackLabel;
  const titleStyle = 'col-start-1 row-start-1 text-balance wrap-anywhere text-[clamp(2rem,9.6vw,2.5rem)] md:text-5xl lg:text-6xl xl:text-[4rem]';
  const buttonStyle = 'col-start-1 row-start-1 px-4 py-3 text-center wrap-anywhere font-semibold';

  return (
    <section
      id="home-slides"
      className="bg-brand-royal-blue text-white"
      aria-label={stegaClean(page?.homeSlidesLabel ?? homePageDefaults.homeSlidesLabel)}
    >
      <div className={`skating-trace grid items-stretch border-b-2 border-brand-golden-yellow ${hasPhoto ? "md:grid-cols-2" : ""}`}>
        {hasPhoto && (
          <div className="relative aspect-[16/9] md:aspect-auto md:min-h-[26rem] md:order-last">
            {slide.imageUrl && <picture className="absolute inset-0 block bg-black">
              {mobileImage && (
                <source media="(max-width: 767px)" srcSet={mobileImage.srcSet ?? mobileImage.src} sizes={mobileImage.sizes} />
              )}
              <Image
                key={`${slide.imageUrl}:${slide.mobileImageUrl ?? ''}`}
                data-sanity={slideField?.('backgroundImage')}
                src={slide.imageUrl}
                unoptimized={preview}
                onError={({currentTarget}) => { currentTarget.hidden = true; }}
                alt={imageAlt}
                fill
                className="object-cover"
                loading="eager"
                fetchPriority={activeIndex === 0 ? 'high' : undefined}
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            </picture>}
          </div>
        )}

        <Container className="relative w-full self-center py-7 md:py-12 lg:pl-[max(2rem,calc(50vw-38rem))]">
          {/* Stack alternatives in each grid cell so the browser reserves the
              largest row before first paint, even when editors change the copy. */}
          <div aria-live="polite" aria-atomic="true">
            <div className="grid">
              <h1 className={titleStyle}>{slide.headline}</h1>
              {slides.map(item => item !== slide && (
                <span key={item._id} aria-hidden="true" className={`slide-title invisible ${titleStyle}`}>
                  {stegaClean(item.headline)}
                </span>
              ))}
            </div>
            <div className="grid max-w-xl">
              {slides.map(item => {
                const category = stegaClean(item.category ?? '').trim().toLowerCase();
                const showCategory = category && !stegaClean(item.headline).toLowerCase().includes(category);
                if (!showCategory && !item.subtitle) return null;
                return (
                  <p key={item._id} aria-hidden={item !== slide}
                    className={`col-start-1 row-start-1 mt-3 text-lg md:text-xl ${item === slide ? '' : 'invisible'}`}>
                    {showCategory && <strong className="font-semibold text-brand-golden-yellow">{item.category}{item.subtitle && ' · '}</strong>}
                    {item.subtitle}
                  </p>
                );
              })}
            </div>
          </div>
          {(hasAction || sharedAction) && (
            <div className="mt-5 flex flex-wrap gap-3">
              {hasAction && (
                <div className="grid max-w-full">
                  {slides.map(item => item.ctaLabel && item.ctaHref && (
                    item === slide
                      ? <Link key={item._id} href={item.ctaHref}
                          className={`${buttonStyle} grid place-items-center rounded-md bg-brand-golden-yellow text-brand-charcoal hover:bg-yellow-400`}>
                          {item.ctaLabel}
                        </Link>
                      : <span key={item._id} aria-hidden="true" className={`${buttonStyle} invisible`}>{stegaClean(item.ctaLabel)}</span>
                  ))}
                </div>
              )}
              {page?.homeSlideFallbackUrl && sharedAction && (
                <Link href={page.homeSlideFallbackUrl}
                  className="grid max-w-full place-items-center rounded-md border-2 border-white px-4 py-3 text-center wrap-anywhere font-semibold hover:bg-white hover:text-brand-royal-blue">
                  {page.homeSlideFallbackLabel}
                </Link>
              )}
            </div>
          )}
        </Container>

        {preview && isEmbedded && (
          <a
            href={`/studio/presentation/heroSlide/${encodeURIComponent(slide._id)}/backgroundImage?preview=%2F`}
            target="_top"
            data-sanity={slideField?.('backgroundImage')}
            className="absolute top-4 right-4 rounded-md bg-brand-royal-blue px-3 py-2 text-sm font-medium"
          >
            Edit slide image
          </a>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-center px-4 py-1">
          <button
            type="button"
            onClick={() => selectAdjacentSlide(-1)}
            aria-label={stegaClean(page?.homePreviousSlideLabel ?? homePageDefaults.homePreviousSlideLabel)}
            className={controlClass}
          >
            <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex min-w-0 flex-wrap justify-center">
            {slides.map(({_id}, index) => (
              <button
                key={_id}
                type="button"
                onClick={() => setSelectedId(_id)}
                aria-label={`${stegaClean(page?.homeSlideLabel ?? homePageDefaults.homeSlideLabel)} ${index + 1}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                className={controlClass}
              >
                <span aria-hidden="true" className={`h-2 rounded-full ${index === activeIndex ? 'w-5 bg-brand-golden-yellow' : 'w-2 bg-white/75'}`} />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => selectAdjacentSlide(1)}
            aria-label={stegaClean(page?.homeNextSlideLabel ?? homePageDefaults.homeNextSlideLabel)}
            className={controlClass}
          >
            <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m9 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
