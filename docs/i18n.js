(function () {
    'use strict';

    var root = document.documentElement;
    var supported = ['en', 'es', 'ru'];
    var names = { en: 'English', es: 'Español', ru: 'Русский' };
    var lang = supported.indexOf(root.getAttribute('data-lang')) >= 0
        ? root.getAttribute('data-lang')
        : 'en';
    var toggle = document.getElementById('langToggle');
    var menu = document.getElementById('langMenu');
    var current = document.getElementById('langCurrent');
    var options = menu ? Array.prototype.slice.call(menu.querySelectorAll('button[data-lang]')) : [];
    var currentYear = String(new Date().getFullYear());

    function loadMessages(code) {
        return fetch('locales/' + code + '/messages.json')
            .then(function (response) {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            })
            .catch(function () {
                return code === 'en' ? {} : loadMessages('en');
            });
    }

    function setSelected(code) {
        options.forEach(function (option) {
            option.setAttribute('aria-checked', String(option.getAttribute('data-lang') === code));
        });
        if (current) {
            current.textContent = names[code] || names.en;
            current.lang = code;
        }
    }

    function translate(messages) {
        document.querySelectorAll('[data-i18n]').forEach(function (el) {
            var value = messages[el.getAttribute('data-i18n')];
            if (typeof value !== 'string') return;
            value = value.replace(/\{year\}/g, currentYear);
            if (value.indexOf('<') !== -1) {
                el.innerHTML = value;
            } else {
                el.textContent = value;
            }
        });

        document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
            var value = messages[el.getAttribute('data-i18n-aria')];
            if (typeof value === 'string') el.setAttribute('aria-label', value);
        });

        var title = document.querySelector('title[data-i18n]');
        var titleMessage = title && messages[title.getAttribute('data-i18n')];
        if (typeof titleMessage === 'string') document.title = titleMessage;

        var description = document.querySelector('meta[name="description"][data-i18n]');
        var descriptionMessage = description && messages[description.getAttribute('data-i18n')];
        if (typeof descriptionMessage === 'string') description.setAttribute('content', descriptionMessage);
    }

    function apply(code) {
        lang = code;
        root.setAttribute('data-lang', code);
        root.lang = code;
        setSelected(code);
        loadMessages(code).then(function (messages) {
            translate(messages);
            root.classList.add('i18n-ready');
        });
    }

    function choose(code) {
        if (supported.indexOf(code) < 0 || code === lang) return;

        try {
            localStorage.setItem('preferred-lang', code);
        } catch (e) { }

        try {
            var url = new URL(location.href);
            if (code === 'en') url.searchParams.delete('lang');
            else url.searchParams.set('lang', code);
            history.replaceState(null, '', url);
        } catch (e) { }

        apply(code);
    }

    function openMenu() {
        if (!menu || !toggle) return;
        menu.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        var target = menu.querySelector('[aria-checked="true"]') || options[0];
        if (target) target.focus();
    }

    function closeMenu(returnFocus) {
        if (!menu || !toggle || menu.hidden) return;
        menu.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        if (returnFocus) toggle.focus();
    }

    if (toggle && menu) {
        toggle.addEventListener('click', function () {
            if (menu.hidden) openMenu();
            else closeMenu(false);
        });

        toggle.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                openMenu();
            } else if (event.key === 'Escape') {
                closeMenu(false);
            }
        });

        options.forEach(function (option) {
            option.addEventListener('click', function () {
                choose(option.getAttribute('data-lang'));
                closeMenu(true);
            });
        });

        menu.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeMenu(true);
                return;
            }

            var index = options.indexOf(document.activeElement);
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                options[(index + 1) % options.length].focus();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                options[(index - 1 + options.length) % options.length].focus();
            } else if (event.key === 'Home') {
                event.preventDefault();
                options[0].focus();
            } else if (event.key === 'End') {
                event.preventDefault();
                options[options.length - 1].focus();
            }
        });

        document.addEventListener('click', function (event) {
            if (menu.hidden) return;
            if (event.target instanceof Element && !event.target.closest('.lang-picker')) closeMenu(false);
        });
    }

    apply(lang);
})();
