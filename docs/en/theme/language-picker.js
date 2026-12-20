(function () {
  var LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh', label: '中文' },
  ];

  var parts = location.pathname.split('/').filter(Boolean);
  var index = -1;
  for (var i = 0; i < parts.length; i++) {
    if (parts[i] === 'en' || parts[i] === 'zh') {
      index = i;
      break;
    }
  }

  var current = index >= 0 ? parts[index] : 'en';
  var prefix = index >= 0 ? '/' + parts.slice(0, index).join('/') : '';

  function targetFor(lang) {
    var rest = index >= 0 ? parts.slice(index + 1).join('/') : '';
    return prefix + '/' + lang + (rest ? '/' + rest : '') + location.search + location.hash;
  }

  function mount() {
    var bar = document.querySelector('.menu-bar-right') || document.querySelector('.menu-bar');
    if (!bar) return;

    var select = document.createElement('select');
    select.className = 'language-picker';
    select.setAttribute('aria-label', 'Language / 语言');
    LANGS.forEach(function (lang) {
      var option = document.createElement('option');
      option.value = lang.code;
      option.textContent = lang.label;
      if (lang.code === current) option.selected = true;
      select.appendChild(option);
    });

    select.addEventListener('change', function () {
      localStorage.setItem('docs-lang', select.value);
      location.href = targetFor(select.value);
    });

    bar.appendChild(select);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
