/* البصمجية — مبدّل الوضع الليلي (يشتغل على كل الصفحات) */
(function () {
  var KEY = 'e5tbar_theme';
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function current() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function paint(t) {
    var root = document.documentElement;
    root.setAttribute('data-theme', t);
    if (t === 'dark') { root.classList.add('dark'); } else { root.classList.remove('dark'); }
    root.style.colorScheme = t;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', t === 'dark' ? '#0D1310' : '#F5EDE4'); }
    var label = t === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي';
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      btns[i].setAttribute('title', label);
      btns[i].setAttribute('aria-label', label);
    }
  }
  var saved = read();
  var initial = saved || ((window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light');
  paint(initial);
  window.toggleTheme = function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) {}
    paint(next);
  };
  document.addEventListener('DOMContentLoaded', function () { paint(current()); });
})();
