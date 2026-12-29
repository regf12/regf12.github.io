(function () {
  'use strict';

  var CODE_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;

  function normalizeCode(value) {
    try {
      return decodeURIComponent(String(value == null ? '' : value).trim());
    } catch (error) {
      return '';
    }
  }

  function resolve(code) {
    var normalized = normalizeCode(code);
    if (!CODE_RE.test(normalized)) return Promise.resolve(false);

    return fetch('/short-links.json', { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('index');
        return response.json();
      })
      .then(function (links) {
        if (!links || typeof links !== 'object' || Array.isArray(links)) return false;
        var target = links[normalized];
        if (typeof target !== 'string' || !target.trim()) return false;

        var url = new URL(target.trim(), window.location.origin + '/');
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;

        window.location.replace(url.href);
        return true;
      })
      .catch(function () {
        return false;
      });
  }

  window.shortLinks = {
    resolve: resolve,
    isValidCode: function (code) {
      return CODE_RE.test(normalizeCode(code));
    },
  };
})();
