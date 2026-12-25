/* ============================================================
   بانر الإعلان: قص الهوامش الفارغة من الصورة تلقائيًا + عرض كامل
   ============================================================ */
(function () {
  var trimCache = new Map();

  function isPaddingPixel(d, i) {
    var r = d[i], g = d[i + 1], b = d[i + 2];
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), av = (r + g + b) / 3;
    return (mx - mn) <= 14 && av >= 168 && av <= 246;
  }

  window.trimAdBorders = function (src) {
    return new Promise(function (resolve) {
      function fail() { resolve({ url: src, w: 0, h: 0, trimmed: false }); }
      if (!src) return fail();
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.onerror = fail;
      img.onload = function () {
        try {
          var w = img.naturalWidth, h = img.naturalHeight;
          if (!w || !h) return fail();
          var c = document.createElement("canvas");
          c.width = w; c.height = h;
          var ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0);
          var d = ctx.getImageData(0, 0, w, h).data;

          function rowGrey(y) {
            var n = 0, t = 0;
            for (var x = 0; x < w; x += 2) { t++; if (isPaddingPixel(d, (y * w + x) * 4)) n++; }
            return n / t;
          }

          var top = 0, bot = h - 1, bestLen = -1, start = null, y;
          for (y = 0; y <= h; y++) {
            var solid = y < h ? rowGrey(y) < 0.97 : false;
            if (solid && start === null) start = y;
            if (!solid && start !== null) {
              if (y - 1 - start > bestLen) { bestLen = y - 1 - start; top = start; bot = y - 1; }
              start = null;
            }
          }
          if (bestLen < 0) return fail();

          function colGrey(x) {
            var n = 0, t = 0;
            for (var yy = top; yy <= bot; yy += 2) { t++; if (isPaddingPixel(d, (yy * w + x) * 4)) n++; }
            return n / t;
          }

          var left = 0, right = w - 1;
          while (left < right && colGrey(left) > 0.9) left++;
          while (right > left && colGrey(right) > 0.9) right--;

          var cw = right - left + 1, ch = bot - top + 1;
          var keep = (cw * ch) / (w * h);
          if (cw < w * 0.25 || ch < h * 0.15 || keep < 0.25) return fail();
          if (left === 0 && top === 0 && right === w - 1 && bot === h - 1) {
            return resolve({ url: src, w: w, h: h, trimmed: false });
          }
          var out = document.createElement("canvas");
          out.width = cw; out.height = ch;
          out.getContext("2d").drawImage(img, left, top, cw, ch, 0, 0, cw, ch);
          resolve({ url: out.toDataURL("image/jpeg", 0.9), w: cw, h: ch, trimmed: true });
        } catch (e) { fail(); }
      };
      img.src = src;
    });
  };

  window.applyAdBannerImage = function (imgEl, src) {
    if (!imgEl) return;
    var link = imgEl.closest("a");
    var token = (imgEl.__adToken = (imgEl.__adToken || 0) + 1);
    function apply(t) {
      if (imgEl.__adToken !== token) return;
      if (t.w && t.h) {
        var ratio = t.w + " / " + t.h;
        imgEl.style.aspectRatio = ratio;
        if (link) { link.style.aspectRatio = ratio; link.style.height = "auto"; }
      }
      imgEl.src = t.url;
    }
    var cached = trimCache.get(src);
    if (cached) return apply(cached);
    window.trimAdBorders(src).then(function (t) { trimCache.set(src, t); apply(t); });
  };

  window.prefetchAdBanners = function (list) {
    (list || []).forEach(function (ad) {
      var src = ad && ad.imgUrl;
      if (!src || trimCache.has(src)) return;
      window.trimAdBorders(src).then(function (t) { trimCache.set(src, t); });
    });
  };
})();
