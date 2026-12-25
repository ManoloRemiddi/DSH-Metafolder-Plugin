// dsh-metafolder-plugin host half.
//
// Durable persistence for the browser plugin's meta-folder document. The
// document is stored through the DSH storage domain form (json backend →
// ~/.dsh/storages/metafolder.json, unit {name:"metafolder",version:1}) and
// exposed to the browser on an owner-authenticated exact route:
//
//   GET /plugins/dsh-metafolder-plugin/doc   → 200 {doc} | 404 (nothing stored yet)
//   PUT /plugins/dsh-metafolder-plugin/doc   → 200 {ok:true} | 400 invalid document
//
// The browser half treats the Host copy as authoritative when the route
// answers, and falls back to its localStorage cache otherwise (older DSH,
// non-web composition, or a storage failure here). Nothing else in the Host
// is touched.

export const name = 'dsh-metafolder-plugin'
export const inject = ['storageDomain']

/** Route the browser half fetches. Keep in sync with DOC_URL in client.js. */
export const DOC_PATH = '/plugins/dsh-metafolder-plugin/doc'
/** Upper bound for a submitted document. The real document is a few KB. */
const MAX_BYTES = 4 * 1024 * 1024
const KEY = 'current'

function isDocument(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && Array.isArray(value.groups)
}

async function readBody(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > MAX_BYTES) throw new Error('payload too large')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

function send(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(body))
}

/**
 * Open the `metafolder` domain. Returns undefined (and logs) when the storage
 * form rejects the request, so the browser half keeps working from
 * localStorage instead of the plugin failing to mount.
 *
 * The spec is the plain object shape `defineDomain()`/`domainTable()` from
 * @deepseek-ai/dsh-storage-domain return (identity helpers); building it here
 * keeps the plugin free of DSH-internal and zod imports. The facility only
 * calls `valueSchema.parse(raw)` when it reads a record.
 */
function openDomain(ctx) {
  const spec = {
    name: 'metafolder',
    version: 1,
    tables: {
      doc: {
        // The browser half owns the field-level schema (normalizeDoc in
        // client.js); the Host only guarantees "one JSON object with a groups
        // array" so an older Host never rejects a document a newer browser
        // half wrote. A record that fails here fails the open (→ 503, browser
        // falls back to localStorage) and is never overwritten.
        valueSchema: { parse(raw) { if (!isDocument(raw)) throw new TypeError('metafolder document must be an object with a groups array'); return raw } },
      },
    },
  }
  return Promise.resolve(ctx.storageDomain.open(spec))
}

export function apply(ctx) {
  const ready = openDomain(ctx).then(
    (domain) => {
      let disposed = false
      ctx.effect(() => () => { disposed = true; return domain.close() }, 'metafolder: storage domain')
      return { domain, isDisposed: () => disposed }
    },
    (error) => {
      console.warn('metafolder: storage domain unavailable, persistence disabled', error)
      return undefined
    },
  )

  ctx.inject(['webServer'], (web) => {
    web.effect(() => web.webServer.register({
      kind: 'exact',
      path: DOC_PATH,
      handler: async (request, response) => {
        const opened = await ready
        if (opened === undefined || opened.isDisposed() || response.destroyed) { send(response, 503, { error: 'storage-unavailable' }); return }
        const table = opened.domain.table('doc')
        try {
          if (request.method === 'GET') {
            const doc = table.get(KEY)
            if (doc === undefined) { send(response, 404, { error: 'not-found' }); return }
            send(response, 200, { doc })
            return
          }
          if (request.method === 'PUT') {
            let doc
            try { doc = await readBody(request) } catch (e) { send(response, 400, { error: 'invalid-json' }); return }
            if (!isDocument(doc)) { send(response, 400, { error: 'invalid-document' }); return }
            await table.put(KEY, doc)
            send(response, 200, { ok: true })
            return
          }
        } catch (e) {
          console.warn('metafolder: document request failed', e)
          send(response, 500, { error: 'storage-error' })
          return
        }
        response.writeHead(405, { Allow: 'GET, PUT' })
        response.end()
      },
    }), 'metafolder: document route')
  })
}
