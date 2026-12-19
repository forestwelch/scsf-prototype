// Preloaded only by the isolated browser-test server.
const fs = require('node:fs')
const {parse, evaluate} = require('groq-js')
const dataset = JSON.parse(fs.readFileSync(process.env.SCSF_VISUAL_CONTENT, 'utf8'))
const publishedDocuments = dataset.filter(({_id}) => !_id.startsWith('drafts.'))
const draftDocuments = new Map(publishedDocuments.map((document) => [document._id, document]))
for (const document of dataset) {
  if (document._id.startsWith('drafts.')) {
    const id = document._id.slice('drafts.'.length)
    draftDocuments.set(id, {...document, _id: id})
  }
}
const draftPerspective = [...draftDocuments.values()]
const networkFetch = global.fetch

function sourceMap(document) {
  const mappings = {}
  const paths = []

  function visit(value, path) {
    if (typeof value === 'string') {
      mappings[path] = {type: 'value', source: {type: 'documentValue', document: 0, path: paths.push(path) - 1}}
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, `${path}[${index}]`))
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([key, item]) => visit(item, `${path}['${key}']`))
    }
  }

  visit(document, '$')
  return {documents: [{_id: document._id, _type: document._type}], paths, mappings}
}

global.fetch = async (input, options) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url)
  if (url.hostname === 'gvxwlqyeqlq01lkb.public.blob.vercel-storage.com') {
    return new Response('<!doctype html><title>Inside Edge issue</title><h1>Inside Edge issue</h1>', {
      headers: {'content-type': 'text/html', 'content-disposition': 'attachment'},
    })
  }
  if (!/(^|\.)sanity\.io$/.test(url.hostname)) return networkFetch(input, options)
  if (!/^scsftest\.api(?:cdn)?\.sanity\.io$/.test(url.hostname)) {
    throw new Error('Visual tests may only use the fixture project.')
  }

  let query = url.searchParams.get('query')
  const params = Object.fromEntries(
    [...url.searchParams].filter(([name]) => name.startsWith('$')).map(([name, value]) => [name.slice(1), JSON.parse(value)]),
  )
  if (!query && options?.body) {
    const payload = JSON.parse(options.body)
    query = payload.query
    Object.assign(params, payload.params)
  }
  if (!query) throw new Error(`Unsupported fixture request: ${url.pathname}`)

  if (query.includes('sanity.previewUrlSecret') && query.includes('"private"')) {
    const secret = params.secret
    return Response.json({result: {
      private: secret === 'visual-tests-preview'
        ? {_id: 'drafts.visual-test-secret', _updatedAt: '2025-01-14T20:00:00Z', secret, studioUrl: `http://127.0.0.1:${process.env.SCSF_PLAYWRIGHT_PORT}/studio`}
        : null,
      public: null,
    }})
  }

  const perspective = url.searchParams.get('perspective')
  const documents = perspective === 'drafts' ? draftPerspective : publishedDocuments
  const result = await (await evaluate(parse(query), {dataset: documents, params})).get()
  return Response.json({
    result,
    syncTags: [],
    ...(url.searchParams.has('resultSourceMap') && result?._type === 'sitePage' ? {resultSourceMap: sourceMap(result)} : {}),
  })
}
