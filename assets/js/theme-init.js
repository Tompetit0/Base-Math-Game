/* Applique le thème enregistré avant le premier rendu pour éviter tout flash. */
(function () {
  try {
    var theme = 'auto';
    var raw = localStorage.getItem('math_academy_save');
    if (raw) {
      var data = JSON.parse(raw);
      if (data && data.settings && ['auto', 'light', 'dark'].indexOf(data.settings.theme) >= 0) {
        theme = data.settings.theme;
      }
    }
    var prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var effective = theme === 'dark' || (theme === 'auto' && prefersDark) ? 'dark' : 'light';
    document.documentElement.dataset.theme = effective;
    document.documentElement.style.colorScheme = effective;
  } catch (error) {
    /* Stockage indisponible : le thème clair par défaut reste appliqué. */
  }
})();
