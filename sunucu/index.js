// Yalnızca ana sayfada çalışır: şifresiz gelen ziyaretçiyi https'e yollar.
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol === 'http:' && url.hostname.endsWith('.enesodev.com')) {
      url.protocol = 'https:';
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
