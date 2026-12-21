// Cloudflare entry point: wraps the OpenNext worker with an edge cache.
//
// Movies, main actors and directors are prerendered in all three languages.
// Lesser-known actor and director pages are rendered on demand; caching that
// HTML at the edge keeps CPU use inside the free plan's limit. (The Cache API
// only works on a custom domain; on *.workers.dev it is a no-op.)

import handler from './.open-next/worker.js'

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from './.open-next/worker.js'

const EDGE_TTL = 60 * 60 * 24
const CACHEABLE = /^\/(ar|en|es)\/(movies|actor|director|blog)\/[^/]+\/?$/

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const cacheable =
      request.method === 'GET' &&
      !url.search &&
      CACHEABLE.test(url.pathname) &&
      !request.headers.has('rsc') &&
      !request.headers.has('next-router-prefetch')

    if (!cacheable) return handler.fetch(request, env, ctx)

    const cache = caches.default
    const key = new Request(url.toString(), { method: 'GET' })
    const hit = await cache.match(key)
    if (hit) return hit

    const response = await handler.fetch(request, env, ctx)
    const isHtml = (response.headers.get('content-type') || '').includes('text/html')
    if (response.status === 200 && isHtml) {
      const copy = new Response(response.clone().body, response)
      copy.headers.delete('set-cookie')
      copy.headers.set('cache-control', `public, max-age=0, s-maxage=${EDGE_TTL}`)
      ctx.waitUntil(cache.put(key, copy))
    }
    return response
  },
}
