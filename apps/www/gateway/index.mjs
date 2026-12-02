const expoOrigin = "https://cmdk-rnbase.expo.app"

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } })
    }

    const publicUrl = new URL(request.url)
    const upstream = new URL(expoOrigin)
    upstream.pathname = publicUrl.pathname
    upstream.search = publicUrl.search

    const headers = new Headers()
    for (const name of ["Accept", "Accept-Language", "If-Modified-Since", "If-None-Match", "If-Range", "Range"]) {
      const value = request.headers.get(name)
      if (value !== null) headers.set(name, value)
    }

    const response = await fetch(upstream, { method: request.method, headers, redirect: "manual" })
    const location = response.headers.get("Location")
    if (location && response.status >= 300 && response.status < 400) {
      const destination = new URL(location, upstream)
      if (destination.origin === upstream.origin) {
        destination.host = publicUrl.host
        destination.protocol = "https:"
        const result = new Response(response.body, response)
        result.headers.set("Location", destination.href)
        return result
      }
    }
    return response
  },
}
