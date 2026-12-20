import PdfPreview from './PdfPreview';
import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import { PortableText as SanityPortableText } from '@portabletext/react';
import type { ReactNode } from 'react';
import {getSiteSettings, type SiteSettings} from '@/lib/sanity.queries';
import { photoDimensions, urlFor } from '@/sanity/lib/image';

interface PortableTextProps {
  value: any[];
  source: {id: string; type: string; path: string};
}

const listItem = ({children}: {children?: ReactNode}) => <li className="ml-4">{children}</li>;
const paragraphClass = 'mb-4 text-gray-700 leading-relaxed';

function Pdf({url, caption, title, label, previewLabel, marker, legacy}: {
  url: string; caption?: string; title: string; label: string; previewLabel?: string; marker?: string; legacy?: boolean;
}) {
  const viewer = <PdfPreview title={title} url={url} label={previewLabel} />;
  return (
    <figure data-sanity={legacy ? marker : undefined} className="my-6">
      {caption && <figcaption className="mb-2 text-sm font-semibold text-gray-700">{caption}</figcaption>}
      {legacy ? viewer : <div data-sanity={marker}>{viewer}</div>}
      <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-brand-bridge-orange hover:underline">
        {label}
      </a>
    </figure>
  );
}

function portableTextComponents(settings: SiteSettings, source: PortableTextProps['source'], preview: boolean) {
  const field = fieldMarker(preview, source.type, source.id);
  const blockMarker = (key?: string) => key && field?.([source.path, {_key: key}]);

return {
  types: {
    image: ({ value }: any) => {
      if (!value?.asset) return null;
      const src = urlFor(value).width(1400).auto('format').url();
      return (
        <figure className="my-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-sanity={blockMarker(value._key)}
            src={src}
            alt={value.alt || ''}
            {...photoDimensions(src, 1400)}
            className="w-full h-auto rounded-lg object-contain shadow-sm"
            loading="lazy"
          />
          {value.caption && (
            <figcaption className="mt-2 text-sm text-gray-500 text-center italic">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
    file: ({ value }: any) => {
      const fileUrl = value?.asset?.url;
      if (!fileUrl) return null;
      return (
        <Pdf url={fileUrl} caption={value.caption} title={value.caption || settings.pdfTitle}
          label={settings.openPdfLabel} previewLabel={settings.previewPdfLabel} marker={blockMarker(value._key)} />
      );
    },
    embed: ({ value }: any) => {
      if (!value?.url) return null;
      return (
        <div data-sanity={blockMarker(value._key)} className="my-6 rounded-lg overflow-hidden shadow-sm" style={{ height: value.height || settings.embedHeight }}>
          <iframe
            title={value.label || settings.embedTitle}
            src={value.url}
            style={{ border: 0, width: '100%', height: '100%' }}
            // @ts-expect-error — allowTransparency is a valid iframe attr not in React types
            allowTransparency="true"
            allowPaymentRequest
          />
        </div>
      );
    },
  },
  block: {
    h1: ({ children }: any) => <h1 className="text-4xl font-bold mb-4 mt-6">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-3xl font-bold mb-3 mt-5">{children}</h2>,
    h3: ({ children }: any) => <h3 className="text-2xl font-semibold mb-2 mt-4">{children}</h3>,
    h4: ({ children }: any) => <h4 className="text-xl font-semibold mb-2 mt-3">{children}</h4>,
    normal: ({ children, value }: any) => {
      const sourceText = value?.children?.map((child: any) => child.text || '').join('') || '';
      const shortcodePattern = /\[pdf-embedder\s+url="(https:\/\/[^\"]+)"(?:\s+title="([^\"]*)")?[^\]]*\]/gi;
      if (!shortcodePattern.test(sourceText)) {
        return <p className={paragraphClass}>{children}</p>;
      }

      shortcodePattern.lastIndex = 0;
      const rendered: ReactNode[] = [];
      let lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = shortcodePattern.exec(sourceText)) !== null) {
        const surroundingText = sourceText.slice(lastIndex, match.index).trim();
        if (surroundingText) rendered.push(<p key={`text-${lastIndex}`} className={paragraphClass}>{surroundingText}</p>);
        const pdfUrl = match[1];
        const title = match[2] || settings.pdfTitle;
        rendered.push(
          <Pdf key={`pdf-${match.index}`} url={pdfUrl} caption={title} title={title}
            label={settings.openPdfLabel} previewLabel={settings.previewPdfLabel} marker={blockMarker(value._key)} legacy />
        );
        lastIndex = shortcodePattern.lastIndex;
      }
      const tail = sourceText.slice(lastIndex).trim();
      if (tail) rendered.push(<p key={`text-${lastIndex}`} className={paragraphClass}>{tail}</p>);
      return <>{rendered}</>;
    },
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-brand-bridge-orange pl-4 italic my-4 text-gray-700">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: any) => <ul className="list-disc list-inside mb-4 space-y-2">{children}</ul>,
    number: ({ children }: any) => <ol className="list-decimal list-inside mb-4 space-y-2">{children}</ol>,
  },
  listItem: {bullet: listItem, number: listItem},
  marks: {
    strong: ({ children }: any) => <strong className="font-bold">{children}</strong>,
    em: ({ children }: any) => <em className="italic">{children}</em>,
    link: ({ value, children }: any) => {
      const href = value?.href || '#';
      return (
        <a
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="text-brand-bridge-orange hover:underline"
        >
          {children}
        </a>
      );
    },
  },
};
}

export default async function PortableText({ value, source }: PortableTextProps) {
  if (!value || !Array.isArray(value)) {
    return null;
  }

  const [settings, preview] = await Promise.all([getSiteSettings(), isVisualPreview()]);
  return <SanityPortableText value={value} components={portableTextComponents(settings, source, preview)} />;
}
