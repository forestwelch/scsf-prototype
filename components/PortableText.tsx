import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import { PortableText as SanityPortableText } from '@portabletext/react';
import type { ReactNode } from 'react';
import {getSiteSettings, type SiteSettings} from '@/lib/sanity.queries';
import { urlFor } from '@/sanity/lib/image';

interface PortableTextProps {
  value: any[];
  source: {id: string; type: string; path: string};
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
            className="w-full h-auto rounded-lg shadow-sm"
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
        <figure className="my-6">
          {value.caption && <figcaption className="mb-2 text-sm font-semibold text-gray-700">{value.caption}</figcaption>}
          <div data-sanity={blockMarker(value._key)}>
            <iframe title={value.caption || settings.pdfTitle} src={fileUrl} className="w-full h-[75vh] min-h-[32rem] rounded-lg border border-gray-200" />
          </div>
          <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-brand-bridge-orange hover:underline">
            {settings.openPdfLabel}
          </a>
        </figure>
      );
    },
    embed: ({ value }: any) => {
      if (!value?.url) return null;
      return (
        <div data-sanity={blockMarker(value._key)} className="my-6 rounded-lg overflow-hidden shadow-sm" style={{ height: value.height || 800 }}>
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
        return <p className="mb-4 text-gray-700 leading-relaxed">{children}</p>;
      }

      shortcodePattern.lastIndex = 0;
      const rendered: ReactNode[] = [];
      let lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = shortcodePattern.exec(sourceText)) !== null) {
        const surroundingText = sourceText.slice(lastIndex, match.index).trim();
        if (surroundingText) rendered.push(<p key={`text-${lastIndex}`} className="mb-4 text-gray-700 leading-relaxed">{surroundingText}</p>);
        const pdfUrl = match[1];
        const title = match[2] || settings.pdfTitle;
        rendered.push(
          <figure key={`pdf-${match.index}`} data-sanity={blockMarker(value._key)} className="my-6">
            <figcaption className="mb-2 text-sm font-semibold text-gray-700">{title}</figcaption>
            <iframe title={title} src={pdfUrl} className="w-full h-[75vh] min-h-[32rem] rounded-lg border border-gray-200" />
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-brand-bridge-orange hover:underline">{settings.openPdfLabel}</a>
          </figure>
        );
        lastIndex = shortcodePattern.lastIndex;
      }
      const tail = sourceText.slice(lastIndex).trim();
      if (tail) rendered.push(<p key={`text-${lastIndex}`} className="mb-4 text-gray-700 leading-relaxed">{tail}</p>);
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
  listItem: {
    bullet: ({ children }: any) => <li className="ml-4">{children}</li>,
    number: ({ children }: any) => <li className="ml-4">{children}</li>,
  },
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
