import type {SanityClient} from '@sanity/client'
import type {SitePage, SiteSettings} from './sanity.queries'
import {parseCoachBioDetails} from './coach-table-fields'
import {legacyCardGroups} from './content-cards'
import {homePageDefaults, shortcutNames} from './home-page-defaults'
import {hostedNewsletterUrl} from './newsletter-issue'
import {editorialFieldName, getEditorialCopyDefaults, getPageEditorialCopy} from './page-editorial-copy'
import {pageSectionGroups} from './page-section-order'
import {getSitePageDefaults} from './site-page-defaults'
import {siteSettingsDefaults} from './site-settings-defaults'
import {builtInPages} from './website-pages'

type StoredDocument = {
  _id: string
  _rev: string
  _type: string
  route?: string
} & Partial<SitePage> & Record<string, unknown>

const legacyEditorialValues: Record<string, Record<string, string>> = {
  '/contact': {recipient: 'Direct this message to (optional)', recipientHint: 'Name of SCSF board member'},
  '/resources': {
    iceTimeMemberBenefitsIncludeReducedFreestyle: 'Member benefits include reduced freestyle session rates and priority booking for test sessions.',
  },
  '/programs': {competitionsEntryeezeCompetitionRegistration: 'EntryEeze — Competition Registration'},
}

function blank(value: unknown) {
  return typeof value !== 'string' || !value.trim()
}

function pageUpdates(document: StoredDocument) {
  const updates: Record<string, unknown> = {}
  const {route, editorialCopy} = document
  const order = pageSectionGroups.find((group) => group.route === route)
  if (order) {
    const keys: readonly string[] = order.sections.map((section) => section[0])
    const saved = document[order.field]
    if (Array.isArray(saved)) {
      const fullOrder = [...new Set([...saved.filter((key) => keys.includes(key)), ...keys])]
      if (fullOrder.length !== saved.length || fullOrder.some((key, index) => key !== saved[index])) {
        updates[order.field] = fullOrder
      }
    }
  }

  if (route === '/') {
    for (const name of shortcutNames) {
      const saved = document.homeShortcuts?.[name]
      const defaults = homePageDefaults.homeShortcuts[name]
      if (!saved) {
        updates[`homeShortcuts.${name}`] = defaults
        continue
      }
      if (blank(saved.label)) updates[`homeShortcuts.${name}.label`] = defaults.label
      if (blank(saved.href)) updates[`homeShortcuts.${name}.href`] = defaults.href
      if (saved.hidden == null) updates[`homeShortcuts.${name}.hidden`] = false
    }
    if (!document.homeShortcuts) {
      for (const name of shortcutNames) delete updates[`homeShortcuts.${name}`]
    }
    for (const link of document.homeQuickLinks ?? []) {
      const defaults = homePageDefaults.homeQuickLinks.find(({_key}) => _key === link._key)
      if (defaults && !link.image?.asset && link.imageUrl == null) {
        updates[`homeQuickLinks[_key == ${JSON.stringify(link._key)}].imageUrl`] = defaults.imageUrl
      }
    }
  }

  if (route === '/the-inside-edge-newsletter-archive') {
    if (document.newsletterCurrentIssueUrl && !document.newsletterIssueDisplay) {
      updates.newsletterIssueDisplay = hostedNewsletterUrl(document.newsletterCurrentIssueUrl) ? 'embed' : 'link'
    }
    if (document.newsletterCurrentIssueLabel === '') updates.newsletterCurrentIssueLabel = 'Current issue'
    if (document.newsletterIssueLinkLabel === '') updates.newsletterIssueLinkLabel = 'Open the current issue'
  }

  if (route && editorialCopy) {
    const defaults = getEditorialCopyDefaults(route)
    const replacedValues = legacyEditorialValues[route] ?? {}
    for (const [name, legacyValue] of Object.entries(replacedValues)) {
      const key = editorialFieldName(route, name)
      const saved = editorialCopy[key]
      if (saved === legacyValue || (route === '/contact' && saved === '')) {
        updates[`editorialCopy.${key}`] = defaults[key]
      }
    }
  }
  return updates
}

function settingsUpdates(document: StoredDocument) {
  if (document.mobileMenuAccessibleLabel != null) return {}
  const label = document.mobileMenuLabel
  if (label === 'Toggle menu') return {mobileMenuLabel: 'Menu', mobileMenuAccessibleLabel: label}
  return blank(label) ? {} : {mobileMenuAccessibleLabel: label}
}

export async function prepareSiteContentBackfill(client: SanityClient, seeDrafts: boolean) {
  const {documents, settings} = await client.fetch<{documents: StoredDocument[]; settings: SiteSettings | null}>(`{
    "settings": *[_id == "siteSettings"][0],
    "documents": *[_type in ["sitePage", "siteSettings", "coach", "navigation"]]
  }`, {}, {perspective: seeDrafts ? 'raw' : 'published'})
  const transaction = client.transaction()
  const changes: string[] = []
  const blockers: string[] = []
  const byId = new Map(documents.map((doc) => [doc._id, doc]))
  const publishedSettings = byId.get('siteSettings')
  const draftSettings = byId.get('drafts.siteSettings')

  function fill(document: StoredDocument, defaults: Record<string, unknown>, updates: Record<string, unknown> = {}) {
    const missing = Object.fromEntries(Object.entries(defaults).filter(([key]) => document[key] == null))
    if (document.editorialCopy && typeof defaults.editorialCopy === 'object' && defaults.editorialCopy) {
      for (const [key, value] of Object.entries(defaults.editorialCopy)) {
        if (document.editorialCopy[key] == null) missing[`editorialCopy.${key}`] = value
      }
    }
    if (missing.cardGroups && document.route) {
      const copy = getPageEditorialCopy(document.route, {
        ...getEditorialCopyDefaults(document.route),
        ...document.editorialCopy,
      })
      missing.cardGroups = legacyCardGroups(document.route, copy, document)
    }
    const fields = {...missing, ...updates}
    if (Object.keys(fields).length === 0) return
    transaction.patch(document._id, (patch) => patch.ifRevisionId(document._rev).set(fields))
    changes.push(`${document._id}: ${Object.keys(fields).join(', ')}`)
  }

  function publishedValues(document: StoredDocument | undefined, defaults: Record<string, unknown>) {
    if (!document) return defaults
    return {
      ...Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, document[key] ?? value])),
      ...(typeof defaults.editorialCopy === 'object' && defaults.editorialCopy
        ? {editorialCopy: {...defaults.editorialCopy, ...document.editorialCopy}} : {}),
    }
  }

  const hasRelease = (id: string) => documents.some((doc) =>
    doc._id.startsWith('versions.') && doc._id.endsWith(`.${id}`),
  )
  const isPublishedId = (id: string) => !id.startsWith('drafts.') && !id.startsWith('versions.')

  for (const page of builtInPages) {
    if (hasRelease(page.id) || documents.some((doc) =>
      doc.route === page.route && isPublishedId(doc._id) && doc._id !== page.id,
    )) {
      blockers.push(`${page.title}: review its release or duplicate document`)
      continue
    }

    const published = byId.get(page.id)
    const draft = byId.get(`drafts.${page.id}`)
    const defaults = getSitePageDefaults(page.route, page.title, settings ?? undefined)
    if (published) {
      fill(published, defaults, pageUpdates(published))
    } else {
      transaction.create({_id: page.id, _type: 'sitePage', ...defaults})
      changes.push(`${page.title}: save current website content`)
    }
    if (draft) {
      const draftDefaults = publishedValues(published, defaults)
      if (page.route === '/') draftDefaults.homeShortcuts = defaults.homeShortcuts
      fill(draft, draftDefaults, pageUpdates(draft))
    }
  }

  if (hasRelease('siteSettings') || documents.some((doc) =>
    doc._type === 'siteSettings' && isPublishedId(doc._id) && doc._id !== 'siteSettings',
  )) {
    blockers.push('Website Settings: review its release or duplicate document')
  } else {
    if (publishedSettings) {
      fill(publishedSettings, siteSettingsDefaults, settingsUpdates(publishedSettings))
    } else {
      transaction.create({_id: 'siteSettings', _type: 'siteSettings', ...siteSettingsDefaults})
      changes.push('Website Settings: save current website values')
    }
    if (draftSettings) fill(draftSettings, publishedValues(publishedSettings, siteSettingsDefaults), settingsUpdates(draftSettings))
  }

  if (!byId.has('navigation') || documents.some((doc) =>
    doc._type === 'navigation' && isPublishedId(doc._id) && doc._id !== 'navigation',
  )) {
    blockers.push('Website menu: review its document ID or duplicate document')
  }

  for (const document of documents.filter(({_type}) => _type === 'coach')) {
    const legacy = parseCoachBioDetails(document.bio)
    const updates = Object.fromEntries(Object.entries(legacy).filter(([key, value]) =>
      value && blank(document[key]),
    ))
    fill(document, {}, updates)
  }

  return {
    changes,
    blockers,
    async apply() {
      if (!seeDrafts) throw new Error('Check drafts and releases before applying.')
      if (blockers.length) throw new Error('Resolve the listed releases or duplicate documents first.')
      if (changes.length > 0) await transaction.commit({visibility: 'sync'})
    },
  }
}
