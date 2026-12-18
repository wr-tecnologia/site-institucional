// CloudFront Function (runtime cloudfront-js-2.0), viewer request event.
// Only normalizes URLs; language detection stays in the browser (feature 001).
//   1. www.<domain>  -> 301 https://<domain> + same path and query string
//   2. path ends /   -> serve <path>index.html from the bucket
//   3. last segment without a dot (/pt) -> 301 /pt/ + same query string
//   4. anything else (files) passes through unchanged
// Keep the syntax to what cloudfront-js-2.0 accepts: no modules, no imports.

function buildQueryString(querystring) {
  var parts = []
  for (var key in querystring) {
    var entry = querystring[key]
    var values = entry.multiValue ? entry.multiValue : [entry]
    for (var i = 0; i < values.length; i++) {
      // Values arrive already encoded; re-emit them as they are. A key without a value
      // (?flag) is parsed by CloudFront as an empty value and comes out as flag=.
      parts.push(key + '=' + values[i].value)
    }
  }
  return parts.length ? '?' + parts.join('&') : ''
}

function redirect(location) {
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: {
      location: { value: location },
      'cache-control': { value: 'public, max-age=3600' },
    },
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- called by the CloudFront runtime
function handler(event) {
  var request = event.request
  var uri = request.uri
  var hostHeader = request.headers.host
  var host = hostHeader ? hostHeader.value.toLowerCase() : ''

  if (host.indexOf('www.') === 0) {
    return redirect('https://' + host.slice(4) + uri + buildQueryString(request.querystring))
  }

  if (uri.charAt(uri.length - 1) === '/') {
    request.uri = uri + 'index.html'
    return request
  }

  var lastSegment = uri.slice(uri.lastIndexOf('/') + 1)
  if (lastSegment.indexOf('.') === -1) {
    return redirect(uri + '/' + buildQueryString(request.querystring))
  }

  return request
}
