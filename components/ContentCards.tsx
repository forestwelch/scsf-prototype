import Image from 'next/image'
import Link from 'next/link'
import {PortableText} from '@portabletext/react'
import {cardGroups, type CardGroupId, type ContentCardGroup} from '@/lib/content-cards'
import {fieldMarker} from '@/sanity/lib/field-marker'
import {urlFor} from '@/sanity/lib/image'

const banner = {
  blue: 'from-brand-royal-blue to-blue-950',
  gold: 'from-orange-800 to-amber-900',
  orange: 'from-brand-bridge-orange to-brand-bridge-orange',
  navy: 'from-brand-royal-blue to-brand-royal-blue',
}

const accent = {
  blue: 'bg-brand-sky-blue/10',
  gold: 'bg-brand-golden-yellow/10',
  orange: 'bg-brand-bridge-orange/10',
  navy: 'bg-brand-royal-blue/10',
}

export default function ContentCards({group, id, documentId, preview}: {
  group: ContentCardGroup
  id: CardGroupId
  documentId?: string
  preview: boolean
}) {
  const display = cardGroups[id].display
  const mark = fieldMarker(preview, 'sitePage', documentId)?.scope(['cardGroups', id, 'cards'])

  return (
    <div className={display === 'banner' ? 'grid grid-cols-1 gap-8 lg:grid-cols-2' : display === 'feature' ? 'space-y-6' : 'grid grid-cols-1 gap-6 md:grid-cols-2'}>
      {group.cards?.map((card) => {
        const image = card.image?.asset ? urlFor(card.image).width(144).height(144).fit('max').url() : card.currentImageUrl
        const path = {_key: card._key}
        const tone = card.tone && Object.hasOwn(banner, card.tone) ? card.tone : 'blue'
        const illustration = image && (
          <Image alt="" data-sanity={mark?.([path, card.image?.asset ? 'image' : 'title'])} src={image} width={display === 'banner' ? 28 : 24}
            height={display === 'banner' ? 28 : 24} className={display === 'banner' ? 'size-7 object-contain' : 'size-6 object-contain'} />
        )
        const body = card.body?.length ? <div className="editable-rich-text"><PortableText value={card.body} /></div> : null
        const callout = card.callout?.length
          ? <div className="editable-rich-text mt-4 rounded-md bg-brand-off-white p-4 text-sm text-gray-600"><PortableText value={card.callout} /></div>
          : null
        return (
          <article key={card._key} className={display === 'compact' ? 'flex gap-4' : 'overflow-hidden rounded-lg bg-white shadow-sm'}>
            {display === 'banner' ? (
              <div className={`bg-brand-royal-blue bg-linear-to-br p-8 text-white ${banner[tone]}`}>
                {illustration && <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-white/20">{illustration}</div>}
                <h3 className="text-2xl font-bold">{card.title}</h3>
                {card.subtitle && <p className="mt-1 text-sm text-white/80">{card.subtitle}</p>}
              </div>
            ) : display === 'compact' ? <div aria-hidden="true" className={`w-2 shrink-0 rounded-full ${accent[tone]}`} /> : null}
            <div className={display === 'compact' ? 'text-sm text-gray-600' : display === 'feature' ? 'p-[clamp(16px,calc(48px-1rem),32px)] text-gray-600' : 'p-6 text-gray-600'}>
              {display === 'feature' ? (
                <div className="mb-4 flex items-start gap-4">
                  {illustration && <div className="flex size-[clamp(48px,8vw,3rem)] shrink-0 items-center justify-center rounded-full bg-brand-bridge-orange">{illustration}</div>}
                  <div><h3 className="text-2xl font-semibold text-brand-charcoal">{card.title}</h3>
                    {card.subtitle && <p className="text-sm font-medium text-brand-bridge-orange">{card.subtitle}</p>}</div>
                </div>
              ) : display !== 'banner' && <>
                {illustration && <div className={`mb-4 flex size-12 items-center justify-center rounded-full ${card.tone ? accent[tone] : 'bg-brand-golden-yellow'}`}>{illustration}</div>}
                <h3 className={display === 'compact' ? 'mb-1 font-semibold text-brand-charcoal' : 'mb-2 text-xl font-semibold text-brand-charcoal'}>{card.title}</h3>
                {card.subtitle && <p className="mb-2 text-sm">{card.subtitle}</p>}
              </>}
              {body}
              {callout}
              {card.action?.label && card.action.url && (
                <Link href={card.action.url} className="mt-4 inline-block font-medium text-brand-bridge-orange hover:underline">
                  {card.action.label}
                </Link>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
