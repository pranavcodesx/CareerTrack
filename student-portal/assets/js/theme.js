/* Runs before the page paints so the saved light/dark choice never flashes. */
(function () {
  try {
    var scope = document.documentElement.dataset.themeScope || (location.pathname.indexOf('/admin-panel/') !== -1 ? 'admin' : location.pathname.indexOf('/recruiter-portal/') !== -1 ? 'recruiter' : 'student');
    var t = JSON.parse(localStorage.getItem('ct_theme_' + scope) || '"light"');
    var dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
