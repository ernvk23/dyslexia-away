(function () {
    'use strict';

    var demo = document.getElementById('demo');
    if (!demo) return;

    var text = document.getElementById('demoText');
    var letterSlider = document.getElementById('letterSpacing');
    var wordSlider = document.getElementById('wordSpacing');
    var lineSlider = document.getElementById('lineHeight');
    var letterVal = document.getElementById('letterValue');
    var wordVal = document.getElementById('wordValue');
    var lineVal = document.getElementById('lineValue');
    var reset = document.getElementById('demoReset');
    var fontButtons = demo.querySelectorAll('[data-font-choice]');
    var sliders = [letterSlider, wordSlider, lineSlider];
    var DEFAULTS = { font: 'system', letterSpacing: 0, wordSpacing: 0, lineHeight: 140 };
    var renderRafId = null;

    // Coalesce DOM writes to one frame, like the extension popup
    function scheduleRender(callback) {
        if (renderRafId) cancelAnimationFrame(renderRafId);
        renderRafId = requestAnimationFrame(function () {
            renderRafId = null;
            callback();
        });
    }

    function formatValue(value, divisor) {
        var result = (value / divisor).toFixed(2);
        return result === '-0.00' ? '0.00' : result;
    }

    function setFont(name) {
        text.setAttribute('data-font', name);
        fontButtons.forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.getAttribute('data-font-choice') === name));
        });
    }

    function updateSliderFill(slider) {
        var min = Number(slider.min);
        var max = Number(slider.max);
        var fill = max === min ? 0 : (Number(slider.value) - min) / (max - min) * 100;
        slider.parentElement.style.setProperty('--fill', fill.toFixed(2) + '%');
    }

    function updateDemo() {
        var letter = parseInt(letterSlider.value, 10);
        var word = parseInt(wordSlider.value, 10);
        var line = parseInt(lineSlider.value, 10);

        text.style.setProperty('--demo-letter-spacing', (letter / 1000).toFixed(3) + 'em');
        text.style.setProperty('--demo-word-spacing', (word / 1000).toFixed(3) + 'em');
        text.style.setProperty('--demo-line-height', (line / 100).toFixed(2));

        letterVal.textContent = formatValue(letter, 1000) + ' em';
        wordVal.textContent = formatValue(word, 1000) + ' em';
        lineVal.textContent = formatValue(line, 100);

        sliders.forEach(updateSliderFill);
    }

    fontButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            setFont(button.getAttribute('data-font-choice'));
        });
    });

    sliders.forEach(function (slider) {
        var min = parseInt(slider.min, 10);
        var max = parseInt(slider.max, 10);
        var step = parseInt(slider.step, 10) || 1;

        slider.addEventListener('input', function () {
            scheduleRender(updateDemo);
        }, { passive: true });

        slider.addEventListener('wheel', function (event) {
            event.preventDefault();
            slider.value = Math.max(min, Math.min(max, parseInt(slider.value, 10) + (-Math.sign(event.deltaY) * step)));
            slider.dispatchEvent(new Event('input'));
        }, { passive: false });
    });

    reset.addEventListener('click', function () {
        scheduleRender(function () {
            letterSlider.value = DEFAULTS.letterSpacing;
            wordSlider.value = DEFAULTS.wordSpacing;
            lineSlider.value = DEFAULTS.lineHeight;
            setFont(DEFAULTS.font);
            updateDemo();
        });
    });

    setFont(text.getAttribute('data-font') || DEFAULTS.font);
    updateDemo();
})();
