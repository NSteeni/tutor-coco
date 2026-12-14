/* Clippy-artiger Begleiter: Sprechblase mit Optionen, Leerlauf-Verhalten, Ziehen, Kontextmenü. */
(function () {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 850px)');
  const IDLE_ANIMS = ['look', 'shake', 'yawn', 'scratch', 'sniff'];
  const TRICKS = [
    { label: 'Pirouette', mood: 'spin', ms: 1300, text: 'Tadaa! Eine Pirouette! 🩰' },
    { label: 'Hüpfen', mood: 'excited', ms: 1600, text: 'Hui! Ich kann sooo hoch springen! ✨' },
    { label: 'Schütteln', mood: 'shake', ms: 1100, text: "Baby, I'm just gonna shake, shake, shake, shake, shake\nI shake it off, I shake it off (whoo-woof-woof)" },
    { label: 'Rolle', mood: 'roll', ms: 1250, text: 'Einmal über den Rücken und zurück auf die Pfoten! 🐾' }
  ];

  let dogEl, caption, treatBucket, bubbleEl, titleEl, ghostEl, liveEl, optionsEl, announcer, poodle;
  let pos = { x: 0, y: 0 };
  let finishWalk = null;
  let target = null;
  let pinned = null;
  let highlighted = null;
  let sleeping = false;
  let sayToken = 0;
  let typing = null;
  let helpProvider = null;
  let lastActivity = Date.now();
  let idleStage = 0;
  let dogName = 'Coco';

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const format = (s) => escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
  const plain = (s) => s.replace(/\*\*|`/g, '');

  /* ---------- Position ---------- */

  function computePos(t) {
    const W = dogEl.offsetWidth;
    const H = dogEl.offsetHeight;
    if (pinned) return { x: clamp(pinned.x, 0, innerWidth - W), y: clamp(pinned.y, 0, innerHeight - H) };
    if (compact.matches) return { x: innerWidth - W - 10, y: innerHeight - H - 10 };
    const bottomY = Math.max(0, innerHeight - H - treatBucket.offsetHeight - 20);
    const lane = document.querySelector('.dog-lane').getBoundingClientRect();
    const x = lane.left + (lane.width - W) / 2;
    const r = t ? t.getBoundingClientRect() : lane;
    const minY = Math.min(Math.max(16, lane.top + 126), bottomY);
    return { x, y: clamp(r.top + r.height / 2 - H / 2, minY, bottomY) };
  }

  function applyPos(animated, ms) {
    dogEl.style.transition = animated ? `transform ${ms}ms cubic-bezier(.45,.05,.4,1)` : 'none';
    dogEl.style.transform = `translate(${Math.round(pos.x)}px, ${Math.round(pos.y)}px)`;
  }

  function moveTo(t) {
    target = t || null;
    const next = computePos(target);
    const current = dogEl.getBoundingClientRect();
    const dist = Math.hypot(next.x - current.left, next.y - current.top);
    finishWalk?.();
    pos = next;
    if (reduceMotion.matches || dist < 4) {
      applyPos(false);
      return Promise.resolve();
    }
    const ms = clamp(dist * 2.2, 450, 1200);
    hideBubble();
    poodle.walk(true);
    applyPos(true, ms);
    return new Promise((resolve) => {
      const timer = setTimeout(() => finishWalk(), ms);
      finishWalk = () => {
        clearTimeout(timer);
        finishWalk = null;
        poodle.walk(false);
        resolve();
      };
    });
  }

  function placeBubble() {
    if (bubbleEl.hidden) return;
    const W = dogEl.offsetWidth;
    const H = dogEl.offsetHeight;
    const bw = bubbleEl.offsetWidth;
    const bh = bubbleEl.offsetHeight;
    let placement = 'above';
    let left = clamp(pos.x + W / 2 - bw / 2, 8, innerWidth - bw - 8);
    let top = pos.y - bh - 14;
    if (compact.matches && !pinned && pos.x - bw >= 20) {
      placement = 'left';
      left = pos.x - bw - 12;
      const bucket = treatBucket.getBoundingClientRect();
      const bottom = left < bucket.right ? bucket.top - 8 : innerHeight - 12;
      top = clamp(pos.y + H / 2 - bh / 2, 8, bottom - bh);
    } else if (top < 8) {
      placement = 'below';
      top = pos.y + H + 14;
      if (top + bh > innerHeight - 8) {
        const right = pos.x + W + 14;
        placement = right + bw <= innerWidth - 8 ? 'right' : 'left';
        left = placement === 'right' ? right : Math.max(8, pos.x - bw - 14);
        top = clamp(pos.y + H / 2 - bh / 2, 8, innerHeight - bh - 8);
      }
    }
    bubbleEl.dataset.placement = placement;
    bubbleEl.style.left = `${Math.round(left)}px`;
    bubbleEl.style.top = `${Math.round(top)}px`;
    bubbleEl.style.setProperty('--tail-x', `${clamp(pos.x + W / 2 - left, 26, bw - 26)}px`);
    bubbleEl.style.setProperty('--tail-y', `${clamp(pos.y + H * 0.4 - top, 26, bh - 26)}px`);
  }

  /* ---------- Sprechblase ---------- */

  function hideBubble() {
    stopTyping(false);
    if (bubbleEl.contains(document.activeElement)) dogEl.focus({ preventScroll: true });
    bubbleEl.hidden = true;
    bubbleEl.classList.remove('show');
    dogEl.setAttribute('aria-expanded', 'false');
  }

  function stopTyping(complete) {
    if (!typing) return;
    clearTimeout(typing.timer);
    if (complete) typing.finish();
    typing = null;
    poodle.talk(false);
  }

  function typeText(html, onDone) {
    ghostEl.innerHTML = html;
    liveEl.innerHTML = html;
    if (reduceMotion.matches) { onDone(); return; }
    const nodes = [];
    const walker = document.createTreeWalker(liveEl, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push({ node: walker.currentNode, text: walker.currentNode.data });
    nodes.forEach((n) => { n.node.data = ''; });
    let ni = 0;
    let ci = 0;
    const finish = () => {
      nodes.forEach((n) => { n.node.data = n.text; });
      typing = null;
      poodle.talk(false);
      onDone();
    };
    const tick = () => {
      for (let k = 0; k < 2 && ni < nodes.length; k++) {
        const n = nodes[ni];
        ci++;
        n.node.data = n.text.slice(0, ci);
        if (ci >= n.text.length) { ni++; ci = 0; }
      }
      if (ni < nodes.length) typing.timer = setTimeout(tick, 20);
      else finish();
    };
    poodle.talk(true);
    typing = { timer: setTimeout(tick, 20), finish };
  }

  function renderOptions(buttons) {
    optionsEl.innerHTML = '';
    buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt' + (b.primary ? ' primary' : '');
      btn.innerHTML = '<span class="bullet" aria-hidden="true"></span><span></span>';
      btn.lastChild.textContent = b.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!b.keep) hideBubble();
        if (b.onClick) b.onClick();
      });
      optionsEl.appendChild(btn);
    });
    optionsEl.hidden = buttons.length === 0;
  }

  /**
   * Coco sagt etwas.
   * opts: { text, title?, buttons?, mood?, moodMs?, target? (Element|null), point? }
   * Ohne `target` bleibt Coco, wo er ist.
   */
  function say(opts) {
    const token = ++sayToken;
    if (sleeping) wake(true);
    const go = 'target' in opts ? moveTo(opts.target) : Promise.resolve();
    return go.then(() => {
      if (token !== sayToken) return;
      if (opts.mood) poodle.play(opts.mood, opts.moodMs || 1600);
      else if (opts.target && !compact.matches && opts.point !== false) poodle.play('point', 1400);

      stopTyping(false);
      titleEl.textContent = opts.title || '';
      titleEl.hidden = !opts.title;
      optionsEl.hidden = true;
      bubbleEl.hidden = false;
      dogEl.setAttribute('aria-expanded', 'true');
      bubbleEl.classList.remove('show');
      void bubbleEl.offsetWidth;
      bubbleEl.classList.add('show');

      const html = format(opts.text);
      announcer.textContent = `${dogName} sagt: ${opts.title ? opts.title + '. ' : ''}${plain(opts.text)}`;
      typeText(html, () => {
        if (token !== sayToken) return;
        renderOptions(opts.buttons || []);
        placeBubble();
      });
      placeBubble();
    });
  }

  /* ---------- Schlafen, Menü, Kunststücke ---------- */

  function sleep() {
    sayToken++;
    hideBubble();
    highlight(null);
    sleeping = true;
    poodle.setBase('sleep');
    caption.textContent = `${dogName} · Aufwecken`;
    dogEl.setAttribute('aria-label', `${dogName} schläft. Klicken zum Aufwecken.`);
  }

  function wake(silent) {
    sleeping = false;
    idleStage = 0;
    poodle.setBase('idle');
    caption.textContent = `${dogName} · Hilfe`;
    dogEl.setAttribute('aria-label', `${dogName}, der Zwergpudel. Klicken für Hilfe.`);
    if (!silent) {
      const token = ++sayToken;
      poodle.play('excited', reduceMotion.matches ? 0 : 1000).then(() => {
        if (token === sayToken) helpProvider?.();
      });
    }
  }

  function chooseTrick() {
    say({
      text: 'Welches Kunststück soll ich dir zeigen?',
      buttons: TRICKS.map((t) => ({ label: t.label, onClick: () => trick(t) }))
    });
  }

  function trick(t) {
    const token = ++sayToken;
    hideBubble();
    poodle.play(t.mood, reduceMotion.matches ? 0 : t.ms).then(() => {
      if (token !== sayToken) return;
      say({
        text: t.text + '\nWollen wir weitermachen?',
        mood: 'happy',
        buttons: [
          { label: 'Ja, weiter geht’s!', primary: true, onClick: () => helpProvider && helpProvider() },
          { label: 'Noch ein Kunststück!', onClick: chooseTrick }
        ]
      });
    });
  }

  function openMenu() {
    say({
      text: 'Wuff? Was kann ich für dich tun?',
      mood: 'excited',
      moodMs: 900,
      buttons: [
        { label: 'Was muss ich hier machen?', primary: true, onClick: () => helpProvider && helpProvider() },
        { label: 'Mach ein Kunststück! 🎾', onClick: chooseTrick },
        { label: 'Leg dich kurz hin 💤', onClick: sleep }
      ]
    });
  }

  function onDogActivate() {
    if (sleeping) wake(false);
    else openMenu();
  }

  /* ---------- Ziehen (wie bei Clippy) ---------- */

  function setupDrag() {
    let start = null;
    let dragging = false;
    let suppressClick = false;
    dogEl.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      const { left, top } = dogEl.getBoundingClientRect();
      start = { id: e.pointerId, px: e.clientX, py: e.clientY, x: left, y: top, mood: poodle.base };
      dragging = false;
      suppressClick = false;
      dogEl.setPointerCapture(e.pointerId);
    });
    dogEl.addEventListener('pointermove', (e) => {
      if (start?.id !== e.pointerId) return;
      const dx = e.clientX - start.px;
      const dy = e.clientY - start.py;
      if (!dragging && Math.hypot(dx, dy) > 6) {
        dragging = true;
        dogEl.classList.add('dragging');
        finishWalk?.();
        if (!sleeping) poodle.setBase('dangle');
      }
      if (dragging) {
        pos = {
          x: clamp(start.x + dx, 0, innerWidth - dogEl.offsetWidth),
          y: clamp(start.y + dy, 0, innerHeight - dogEl.offsetHeight)
        };
        applyPos(false);
        placeBubble();
      }
    });
    const end = (e) => {
      if (start?.id !== e.pointerId) return;
      if (dragging) {
        pinned = { ...pos };
        suppressClick = true;
        dogEl.classList.remove('dragging');
        if (!sleeping) {
          poodle.setBase(start.mood);
          if (e.type === 'pointerup' && start.mood === 'idle') poodle.play('shake', 900);
        }
      }
      start = null;
      dragging = false;
    };
    dogEl.addEventListener('pointerup', end);
    dogEl.addEventListener('pointercancel', end);
    dogEl.addEventListener('click', (e) => {
      if (e.detail === 0 || !suppressClick) onDogActivate();
    });
  }

  function setupTreats() {
    const cookie = document.getElementById('treat-drag');
    const hint = treatBucket.querySelector('small');
    const status = document.getElementById('treat-status');
    const overCoco = (e) => dogEl.contains(document.elementFromPoint(e.clientX, e.clientY));
    let start = null;
    let dragging = false;
    let suppressClick = false;
    let feedbackTimer;

    function giveFeedback(message, announcement) {
      clearTimeout(feedbackTimer);
      hint.textContent = message;
      status.textContent = announcement;
      feedbackTimer = setTimeout(() => {
        hint.textContent = 'Zu Coco ziehen';
        status.textContent = '';
        poodle.el.classList.remove('feeding');
      }, 1600);
    }

    function feed() {
      if (sleeping) wake(true);
      poodle.el.classList.add('feeding');
      giveFeedback('Lecker!', `${dogName} hat das Leckerli gefressen.`);
    }

    treatBucket.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || start) return;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY };
      suppressClick = false;
      treatBucket.setPointerCapture(e.pointerId);
    });
    treatBucket.addEventListener('pointermove', (e) => {
      if (start?.id !== e.pointerId) return;
      if (!dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return;
      dragging = true;
      cookie.hidden = false;
      cookie.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      dogEl.classList.toggle('treat-target', overCoco(e));
    });
    const end = (e) => {
      if (start?.id !== e.pointerId) return;
      suppressClick = dragging || e.type !== 'pointerup';
      if (dragging && e.type === 'pointerup') {
        if (overCoco(e)) feed();
        else giveFeedback('Auf Coco ziehen', `Ziehe den Keks auf ${dogName}, um ihn zu füttern.`);
      }
      start = null;
      dragging = false;
      cookie.hidden = true;
      dogEl.classList.remove('treat-target');
    };
    treatBucket.addEventListener('pointerup', end);
    treatBucket.addEventListener('pointercancel', end);
    treatBucket.addEventListener('lostpointercapture', end);
    treatBucket.addEventListener('click', (e) => {
      if (e.detail === 0 || !suppressClick) feed();
    });
  }

  /* ---------- Leerlauf ---------- */

  function setupIdle() {
    const reset = () => { lastActivity = Date.now(); idleStage = 0; };
    ['pointerdown', 'keydown', 'input', 'wheel'].forEach((ev) => document.addEventListener(ev, reset, true));
    setInterval(() => {
      if (sleeping || typing || !bubbleEl.hidden || document.activeElement === dogEl || dogEl.classList.contains('dragging')) return;
      const idle = Date.now() - lastActivity;
      if (idle > 15000 && idleStage === 0) {
        idleStage = 1;
        poodle.play(IDLE_ANIMS[Math.floor(Math.random() * IDLE_ANIMS.length)], 1800);
      } else if (idle > 35000 && idleStage === 1) {
        idleStage = 2;
        say({
          text: 'Psst! 🐾 Bist du noch da? Brauchst du Hilfe?',
          mood: 'think',
          buttons: [
            { label: 'Ja, erklär’s mir nochmal', primary: true, onClick: () => helpProvider && helpProvider() },
            { label: 'Nein danke, ich überlege noch' }
          ]
        });
      } else if (idle > 90000 && idleStage === 2) {
        idleStage = 3;
        sleep();
      }
    }, 1000);
  }

  /* ---------- Hervorheben ---------- */

  function highlight(el) {
    if (highlighted) highlighted.classList.remove('buddy-highlight');
    highlighted = el || null;
    if (highlighted) highlighted.classList.add('buddy-highlight');
  }

  /* ---------- Init ---------- */

  function init(options) {
    dogName = options.name || dogName;
    dogEl = document.getElementById('buddy');
    caption = dogEl.querySelector('.buddy-caption');
    treatBucket = document.getElementById('treat-bucket');
    bubbleEl = document.getElementById('bubble');
    titleEl = bubbleEl.querySelector('.bubble-title');
    ghostEl = bubbleEl.querySelector('.bubble-text .ghost');
    liveEl = bubbleEl.querySelector('.bubble-text .live');
    optionsEl = bubbleEl.querySelector('.bubble-options');
    announcer = document.getElementById('announcer');
    poodle = window.Poodle.mount(dogEl.querySelector('.buddy-dog'));

    bubbleEl.querySelector('.bubble-close').addEventListener('click', (e) => {
      e.stopPropagation();
      sayToken++;
      hideBubble();
      poodle.play('sad', 1200);
    });
    bubbleEl.addEventListener('click', () => stopTyping(true));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !bubbleEl.hidden) { sayToken++; hideBubble(); }
    });

    pos = computePos(null);
    applyPos(false);
    dogEl.setAttribute('aria-expanded', 'false');

    const reposition = () => {
      finishWalk?.();
      pos = computePos(target);
      applyPos(false);
      placeBubble();
    };
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, { passive: true });

    setupDrag();
    setupTreats();
    setupIdle();
  }

  window.Buddy = {
    init,
    say,
    sleep,
    highlight,
    hide: () => { sayToken++; hideBubble(); },
    react: (mood, ms) => poodle.play(mood, ms),
    setBase: (mood) => { if (!sleeping) poodle.setBase(mood); },
    setHelp: (fn) => { helpProvider = fn; },
    unpin: () => { pinned = null; },
    get sleeping() { return sleeping; }
  };
})();
