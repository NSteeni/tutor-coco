/* Coco, der Zwergpudel – SVG-Figur mit Stimmungen (Moods) und Animationen. */
(function () {
  'use strict';

  function markup() {
    return `
<svg class="poodle" viewBox="0 0 200 215" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" data-mood="idle">
  <defs>
    <linearGradient id="coco-coat" x2=".24" y2="1">
      <stop stop-color="#f5dfbd"/><stop offset="1" stop-color="#dfae7c"/>
    </linearGradient>
    <linearGradient id="coco-ears" x2="0" y2="1">
      <stop stop-color="#d6a274"/><stop offset="1" stop-color="#b77e53"/>
    </linearGradient>
    <path id="coco-paw" d="M-12 0C-14-7-9-12-3-12C3-15 11-11 12-5C17 2 13 10 6 11C3 13-1 12-3 12C-11 14-17 7-12 0Z"/>
    <path id="coco-heart" d="M0 3C-7-5-13 5 0 13C13 5 7-5 0 3Z"/>
    <path id="coco-star" d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"/>
  </defs>
  <ellipse class="p-shadow" cx="99" cy="204" rx="55" ry="7"/>
  <g class="p-root">
    <g class="p-tail">
      <path class="p-coat p-edge" d="M133 183C156 178 174 161 172 147C177 142 173 134 167 135C161 130 154 136 155 141C150 145 152 150 153 152C150 163 143 168 132 172Z"/>
      <path class="p-curl" d="M161 147Q167 148 168 142"/>
    </g>
    <path class="p-coat p-edge" d="M74 112Q100 103 124 115C136 129 130 151 145 170Q155 181 149 191Q146 200 133 198Q99 195 65 199C52 200 46 193 50 182Q50 172 61 164Q66 146 67 131Z"/>
    <path class="p-curl" d="M57 184q5-5 9-1m67-9q7-1 9 6"/>
    <path class="p-harness" d="M72 119Q98 135 126 120L132 140Q118 155 99 164Q82 157 67 140Z"/>
    <path class="p-stitch" d="M73 134Q84 146 99 153Q115 146 125 134"/>
    <path class="p-tag" d="M94 148q5-4 10 0l1 7q-1 6-6 7q-5-1-6-7Z"/>
    <path class="p-tag-shine" d="M97 153h4"/>
    <g transform="translate(76 159)">
      <g class="p-leg-l">
        <path class="p-coat p-edge" d="M-10-9Q-14-1-10 4Q-14 10-9 17Q-13 25-9 31Q-16 37-10 43Q-6 48 1 46Q7 48 13 42Q16 37 12 32L13 22Q17 17 13 11Q16 4 12 0Q15-7 10-10"/>
        <path class="p-curl" d="M-3 34q5-3 8 1m-8 6 1 4m6-5 1 4"/>
      </g>
    </g>
    <g transform="translate(121 159)">
      <g class="p-leg-r">
        <path class="p-coat p-edge" d="M-10-10Q-14-2-11 4Q-15 10-11 16Q-14 24-10 30Q-16 36-11 42Q-6 47 0 45Q7 47 13 41Q16 36 11 32L12 23Q16 18 12 12Q16 5 12 0Q15-7 9-11"/>
        <path class="p-curl" d="M-4 33q4-3 8 0m-7 6 1 4m6-5 1 4"/>
      </g>
    </g>
    <g class="p-head">
      <path class="p-ear p-edge" d="M57 58C42 50 31 64 33 78Q26 86 32 95Q28 105 36 110Q35 122 48 124Q58 130 65 119Q73 111 66 101L67 70Z"/>
      <path class="p-ear p-edge" d="M139 58C151 53 165 64 164 77Q172 85 166 94Q173 103 164 111Q165 123 152 124Q141 129 134 118Q127 111 134 101L131 69Z"/>
      <path class="p-curl p-ear-curl" d="M45 72q-9 4-6 13m3 9q-7 5-1 11m8 6q3 5 8-1m96-38q8 4 6 12m1 10q6 6 1 11m-11 7q-3 5-8 0"/>
      <path class="p-coat p-edge" d="M56 62C46 57 47 45 56 41C53 30 65 25 73 30C76 19 88 20 94 26C100 15 114 20 118 27C127 21 138 26 137 35C150 36 155 47 147 54Q156 62 149 71Q156 79 149 87Q155 96 146 104Q149 113 139 117Q137 127 124 126Q118 135 106 132Q96 138 87 132Q74 134 70 126Q57 127 56 116Q44 112 50 103Q41 96 48 88Q42 79 50 73Z"/>
      <path class="p-gleam" d="M57 52Q62 48 66 50Q62 39 75 39Q80 30 92 37Q103 25 115 37Q127 30 134 43Q142 43 144 49Q132 43 123 48Q113 40 101 47Q92 40 85 48Q72 44 65 55Z"/>
      <path class="p-curl" d="M67 49c-3-6 6-10 9-4m8 2c1-7 12-8 12-1q-1 4-5 3m14-7q10-7 15 1q2 5-3 7m12-7q7-1 9 6M59 66q2-8 11-7m61 0q8-1 11 5m-85 46q2 5 8 5m69 2q6-2 8-7"/>
      <path class="p-muzzle" d="M99 81C91 78 87 82 84 88C77 85 69 91 70 98C63 102 64 113 73 116C76 123 87 125 94 121Q101 129 109 122C119 124 128 121 129 115C138 110 137 101 131 98C131 91 122 87 116 89C113 82 105 77 99 81Z"/>
      <path class="p-curl p-muzzle-curl" d="M76 104q2-4 7-3m32 0q5-1 8 3m-31-18q4-4 10-3"/>
      <g class="p-blush"><ellipse cx="65" cy="91" rx="6" ry="3.8"/><ellipse cx="134" cy="91" rx="6" ry="3.8"/></g>
      <g class="p-eye-open">
        <g class="p-eye"><ellipse class="p-ink" cx="78" cy="76" rx="8.3" ry="9.2"/><circle class="shine" cx="76" cy="73" r="2.7"/><circle class="shine" cx="81" cy="79" r="1.1"/></g>
        <g class="p-eye"><ellipse class="p-ink" cx="122" cy="76" rx="8.3" ry="9.2"/><circle class="shine" cx="120" cy="73" r="2.7"/><circle class="shine" cx="125" cy="79" r="1.1"/></g>
      </g>
      <path class="p-eye-happy p-line" d="M70 79q8-11 16 0m28 0q8-11 16 0"/>
      <path class="p-eye-closed p-line" d="M70 77q8 7 16 0m28 0q8 7 16 0"/>
      <path class="p-brows p-line" d="M72 65q4-4 10-5m36 1q6 0 10 4"/>
      <g class="p-nose">
        <path class="p-ink" d="M89 94C89 87 111 87 111 94C111 99 104 104 100 104C96 104 89 99 89 94Z"/>
        <ellipse class="p-nose-shine" cx="97" cy="92.8" rx="4" ry="1.4"/>
      </g>
      <path class="p-mouth-closed p-line" d="M100 103v4m-12-1q4 8 12 1q8 7 12-1"/>
      <g class="p-mouth-open"><path class="mouth-in" d="M90 105Q100 110 110 105Q108 119 100 119Q92 119 90 105Z"/><ellipse class="tongue" cx="100" cy="115" rx="5" ry="3"/></g>
      <g class="p-file"><g transform="translate(108 104) rotate(-14)">
        <path class="file-paper" d="M0 0 H18 L25 7 V29 H0 Z"/>
        <path class="file-fold" d="M18 0 V7 H25"/>
        <rect class="file-zip" x="9" y="4" width="5" height="16" rx="1"/>
      </g></g>
    </g>
    <g class="p-wave">
      <path class="p-coat p-edge" d="M84 150Q70 131 50 119L43 131Q53 149 71 160"/>
      <use class="p-coat p-edge" href="#coco-paw" x="45" y="120"/>
      <path class="p-curl" d="M40 115v4m6-6v5"/>
    </g>
    <g class="p-shy">
      <path class="p-coat p-edge" d="M81 154Q66 125 71 83L84 80Q87 115 92 140M119 154Q134 125 129 83L116 80Q113 115 108 140"/>
      <use class="p-coat p-edge" href="#coco-paw" x="78" y="78"/>
      <use class="p-coat p-edge" href="#coco-paw" x="122" y="78"/>
      <path class="p-curl" d="M73 75v4m6-5v5m38-4v4m6-5v5"/>
    </g>
  </g>
  <g class="p-fx">
    <g class="p-zzz"><text x="150" y="48">z</text><text x="164" y="34">z</text><text x="178" y="19">Z</text></g>
    <g class="p-hearts"><g class="h1"><use href="#coco-heart" x="33" y="41"/></g><g class="h2"><use href="#coco-heart" x="166" y="37"/></g></g>
    <text class="p-question" x="164" y="52">?</text>
    <g class="p-sparkles"><use href="#coco-star" x="27" y="52"/><use href="#coco-star" x="170" y="40"/><use href="#coco-star" x="178" y="101"/></g>
  </g>
</svg>`;
  }

  function mount(container) {
    container.innerHTML = markup();
    const svg = container.querySelector('svg');
    let base = 'idle';
    let anim = null;
    let animTimer = null;
    let animResolve = null;

    const apply = () => { svg.dataset.mood = anim || base; };
    const stop = () => {
      clearTimeout(animTimer);
      if (animResolve) animResolve();
      animResolve = null;
      anim = null;
    };

    (function blinkLoop() {
      setTimeout(() => {
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) svg.classList.add('blink');
        setTimeout(() => { svg.classList.remove('blink'); blinkLoop(); }, 140);
      }, 1800 + Math.random() * 3500);
    })();

    return {
      el: svg,
      get base() { return base; },
      setBase(mood) { stop(); base = mood; apply(); },
      play(mood, ms = 1500) {
        stop();
        svg.dataset.mood = 'none';
        void svg.getBoundingClientRect(); // Animation neu starten
        anim = mood;
        apply();
        return new Promise((resolve) => {
          animResolve = resolve;
          animTimer = setTimeout(() => { anim = null; animResolve = null; apply(); resolve(); }, ms);
        });
      },
      talk(on) { svg.classList.toggle('talking', on); },
      walk(on) { svg.classList.toggle('walking', on); }
    };
  }

  window.Poodle = { mount };
})();
