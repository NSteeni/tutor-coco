/* Der Tutorial-Ablauf: Schritte, simulierter Browser und Cocos Kommentare. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Optional personalisierbar per Link: ?box=u123456&file=Rechnung.pdf (niemals Passwörter!)
  const params = new URLSearchParams(location.search);
  const boxParam = (params.get('box') || '').trim().toLowerCase();
  const HAS_REAL_BOX = /^u\d{3,12}(-sub\d{1,4})?$/.test(boxParam);
  const BOX = HAS_REAL_BOX ? boxParam : 'u123456';
  const HOST = `${BOX}.your-storagebox.de`;
  const fileParam = (params.get('file') || '').trim();
  const FILE = /^[\w .()\-äöüÄÖÜß]{1,80}\.[a-z0-9]{1,6}$/i.test(fileParam) ? fileParam : 'Urlaubsfotos-2026.zip';

  const LISTING = [
    { name: 'Backups/', folder: true, date: '02.11.2026 09:14', size: '-' },
    { name: 'Dokumente/', folder: true, date: '28.11.2026 17:40', size: '-' },
    { name: 'Einkaufsliste.txt', date: '01.12.2026 08:02', size: '1,2 KB' },
    { name: 'Hundefutter-Bestellung.pdf', date: '05.12.2026 19:33', size: '214 KB' },
    { name: 'Rechnung-November.pdf', date: '30.11.2026 12:10', size: '88 KB' },
    { name: FILE, date: '12.12.2026 20:45', size: '48,2 MB' }
  ].filter((e, i, all) => all.findIndex((o) => o.name === e.name) === i);

  const timers = [];
  let downloadFrame = null;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers.length = 0;
    cancelAnimationFrame(downloadFrame);
    downloadFrame = null;
  };

  /* ---------- Grundgerüst ---------- */

  $$('[data-fill="host"]').forEach((el) => { el.textContent = HOST; });
  $$('[data-fill="box"]').forEach((el) => { el.textContent = BOX; });
  $$('[data-fill="file"]').forEach((el) => { el.textContent = FILE; });
  if (HAS_REAL_BOX) {
    const link = $('#real-link');
    link.href = `https://${HOST}`;
    link.hidden = false;
  }

  const els = {
    addressForm: $('#address-form'),
    address: $('#address-input'),
    tabTitle: $('#tab-title'),
    loadingText: $('#loading-text'),
    authForm: $('#auth-form'),
    authUser: $('#auth-user'),
    authPass: $('#auth-pass'),
    listing: $('#listing'),
    dlBtn: $('#downloads-btn'),
    dlPanel: $('#downloads-panel'),
    dlStatus: $('#dp-status'),
    dlBar: $('#dp-bar'),
    dlFolder: $('#dp-folder'),
    dlName: $('#dp-name'),
    ring: $('#ring-fg')
  };

  const tbody = els.listing.querySelector('tbody');
  LISTING.forEach((entry) => {
    const tr = document.createElement('tr');
    const icon = entry.folder ? '📁' : /\.zip$/i.test(entry.name) ? '🗜️' : /\.pdf$/i.test(entry.name) ? '📕' : '📄';
    tr.innerHTML = '<td><span class="ico" aria-hidden="true"></span><a href="#"></a></td><td></td><td></td>';
    tr.querySelector('.ico').textContent = icon;
    tr.querySelector('a').textContent = entry.name;
    tr.children[1].textContent = entry.date;
    tr.children[2].textContent = entry.size;
    tr.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); onFileClick(entry); });
    if (entry.name === FILE) tr.dataset.target = 'true';
    tbody.appendChild(tr);
  });

  function showPanel(name) { $$('.panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === name)); }
  function showPage(name) { $$('.page').forEach((p) => p.classList.toggle('active', p.dataset.page === name)); }

  /* ---------- Fortschritt ---------- */

  const BROWSER_STEPS = [
    { id: 'welcome', label: 'Hallo', enter: welcome },
    { id: 'checklist', label: 'Vorbereiten', enter: checklist },
    { id: 'address', label: 'Adresse', enter: address },
    { id: 'login', label: 'Anmelden', enter: login },
    { id: 'files', label: 'Datei finden', enter: files },
    { id: 'download', label: 'Herunterladen', enter: download },
    { id: 'done', label: 'Geschafft', enter: done }
  ];
  let STEPS = BROWSER_STEPS;
  let stepIndex = -1;
  let maxReached = 0;

  const stepper = $('#stepper');
  function renderStepper() {
    stepper.replaceChildren();
    STEPS.forEach((s, i) => {
      const li = document.createElement('li');
      li.innerHTML = '<button type="button"><span class="num"></span><span class="lbl"></span></button>';
      li.querySelector('.lbl').textContent = s.label;
      li.querySelector('button').addEventListener('click', () => { if (i <= maxReached && i !== stepIndex) goTo(i); });
      stepper.appendChild(li);
    });
    updateStepper();
  }

  function updateStepper() {
    $$('#stepper li').forEach((li, i) => {
      const isDone = i < maxReached && i !== stepIndex;
      li.classList.toggle('current', i === stepIndex);
      li.classList.toggle('done', isDone);
      li.querySelector('.num').textContent = isDone ? '✓' : String(i + 1);
      li.querySelector('button').disabled = i > maxReached;
      if (i === stepIndex) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }

  function goTo(i) {
    clearTimers();
    $('#copy-status').hidden = true;
    stepIndex = i;
    maxReached = Math.max(maxReached, i);
    updateStepper();
    Buddy.hide();
    Buddy.unpin();
    Buddy.highlight(null);
    Buddy.setBase('idle');
    STEPS[i].enter();
  }
  const next = () => goTo(stepIndex + 1);

  /* ---------- 1. Willkommen ---------- */

  function welcome() {
    showPanel('welcome');
    const help = () => Buddy.say({
      target: $('.welcome-card'),
      mood: 'wave',
      moodMs: 2400,
      title: 'Wuff! Ich bin Coco 🐩',
      text: 'Es sieht so aus, als möchtest du eine **Datei von deiner Storage Box herunterladen**.\nSoll ich dir dabei helfen?',
      buttons: [
        { label: 'Ja, bitte hilf mir!', primary: true, onClick: chooseRoute },
        { label: 'Nein danke, ich schaffe das alleine.', onClick: declined }
      ]
    });
    Buddy.setHelp(help);
    later(help, 500);
  }

  function declined() {
    Buddy.say({
      mood: 'sad',
      moodMs: 2500,
      text: 'Oh… okay. 🥺 Ich leg mich hier hin. Klick mich einfach an, wenn du mich doch brauchst!',
      buttons: [
        { label: 'Ach komm, hilf mir doch', primary: true, onClick: chooseRoute },
        { label: 'Gute Nacht, Coco', onClick: () => Buddy.sleep() }
      ]
    });
  }

  function chooseRoute() {
    clearTimers();
    Buddy.hide();
    Buddy.highlight(null);
    showPanel('choice');
    const help = () => Buddy.say({
      target: $('#choice-card'),
      text: 'Wie möchtest du herunterladen? **Im Browser** üben wir eine einzelne Datei. **Auf dem Mac mit rsync** bereiten wir einen Befehl für alle Daten vor.',
      buttons: [
        { label: 'Im Browser', primary: true, onClick: () => selectRoute(false) },
        { label: 'Auf dem Mac mit rsync', onClick: () => selectRoute(true) }
      ]
    });
    Buddy.setHelp(help);
    help();
  }

  const mac = MacTutorial.create({ showPanel, next, exampleHost: HOST, confetti });
  function selectRoute(isMac) {
    mac.reset();
    STEPS = isMac ? [BROWSER_STEPS[0], ...mac.steps] : BROWSER_STEPS;
    maxReached = 0;
    $('.brand p').textContent = isMac ? 'Mac & rsync · Hetzner Storage Box' : 'Browser-Übung · Hetzner Storage Box';
    renderStepper();
    goTo(1);
  }
  $('#choose-browser').addEventListener('click', () => selectRoute(false));
  $('#choose-mac').addEventListener('click', () => selectRoute(true));
  $('#start-btn').addEventListener('click', () => { if (stepIndex === 0) chooseRoute(); });

  /* ---------- 2. Vorbereiten ---------- */

  const checks = $$('[data-check]');
  const checklistNext = $('#checklist-next');
  checklistNext.addEventListener('click', () => { if (stepIndex === 1 && !checklistNext.disabled) next(); });
  $('#checklist-skip').addEventListener('click', () => { if (stepIndex === 1) next(); });

  function checklist() {
    showPanel('checklist');
    checks.forEach((c) => { c.checked = false; });
    checklistNext.disabled = true;
    const help = () => Buddy.say({
      target: $('#checklist-card'),
      text: 'Bevor es losgeht, brauchst du **drei Dinge**: die Adresse, deinen Benutzernamen und dein Passwort.\nHake ab, was du schon hast!',
      buttons: [{ label: 'Mir fehlt etwas 😟', onClick: missing }]
    });
    Buddy.setHelp(help);
    help();
  }

  function missing() {
    Buddy.say({
      mood: 'think',
      moodMs: 2500,
      text: 'Kein Problem! Frag die Person, die deine Storage Box eingerichtet hat:\n„Kannst du mir bitte **Adresse, Benutzername und Passwort** für die Storage Box geben?“\n\nZum Üben kannst du aber trotzdem weitermachen.',
      buttons: [
        { label: 'Okay, trotzdem weiter üben', primary: true, onClick: next },
        { label: 'Zurück zur Liste', onClick: () => Buddy.say({ text: 'Hake einfach ab, was du schon hast. 🐾', buttons: [{ label: 'Mir fehlt etwas 😟', onClick: missing }] }) }
      ]
    });
  }

  checks.forEach((c) => c.addEventListener('change', () => {
    if (stepIndex !== 1) return;
    const count = checks.filter((x) => x.checked).length;
    checklistNext.disabled = count < checks.length;
    if (count === checks.length) {
      Buddy.say({
        mood: 'excited',
        moodMs: 2000,
        text: 'Super, du hast alles! 🎉 Dann öffnen wir jetzt den **Internet-Browser**.',
        buttons: [{ label: 'Weiter', primary: true, onClick: next }]
      });
    } else {
      Buddy.react('happy', 1000);
      Buddy.say({ text: `Prima! ${count} von 3 abgehakt. 🐾`, buttons: [{ label: 'Mir fehlt etwas 😟', onClick: missing }] });
    }
  }));

  /* ---------- 3. Adresse ---------- */

  let typedRemarkShown = false;

  function resetBrowser() {
    els.dlBtn.hidden = true;
    els.dlPanel.hidden = true;
    els.dlBtn.setAttribute('aria-expanded', 'false');
    els.dlBtn.classList.remove('done', 'pulse');
    els.ring.style.strokeDashoffset = '';
  }

  function address() {
    showPanel('browser');
    showPage('newtab');
    resetBrowser();
    els.tabTitle.textContent = 'Neuer Tab';
    els.address.value = '';
    els.address.readOnly = false;
    typedRemarkShown = false;
    const help = () => {
      Buddy.highlight(els.addressForm);
      Buddy.say({
        target: els.addressForm,
        text: `Das ist ein **Internet-Browser**. Klicke oben in die **Adresszeile** und tippe ein:\n\`${HOST}\`\nDann drückst du die **Enter-Taste** ⏎.`,
        buttons: [
          { label: 'Tipp es für mich ein', onClick: autoType },
          { label: 'Wo ist die Enter-Taste?', onClick: enterHelp }
        ]
      });
    };
    Buddy.setHelp(help);
    help();
  }

  function enterHelp() {
    Buddy.say({
      mood: 'think',
      text: 'Die **Enter-Taste** ist die große Taste rechts auf der Tastatur – oft mit einem abgeknickten Pfeil ⏎ darauf.',
      buttons: [{ label: 'Alles klar!', primary: true, onClick: () => els.address.focus() }]
    });
  }

  function autoType() {
    if (stepIndex !== 2 || els.address.readOnly) return;
    clearTimers();
    els.address.value = HOST;
    typedRemarkShown = true;
    els.address.focus();
    Buddy.say({ mood: 'excited', text: 'So, getippt! ✍️ Jetzt drückst du nur noch die **Enter-Taste** ⏎.', buttons: [{ label: 'Wo ist die Enter-Taste?', onClick: enterHelp }] });
  }

  els.address.addEventListener('input', () => {
    if (stepIndex !== 2 || typedRemarkShown) return;
    typedRemarkShown = true;
    Buddy.react('excited', 1200);
    Buddy.say({ text: 'Es sieht so aus, als würdest du eine Adresse eintippen! 🐾 Weiter so – am Ende **Enter** drücken.' });
  });

  els.addressForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (stepIndex !== 2 || els.address.readOnly) return;
    const value = els.address.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '').replace(/\s+/g, '');
    if (value === HOST) {
      els.address.value = `https://${HOST}`;
      els.address.readOnly = true;
      els.address.blur();
      Buddy.highlight(null);
      els.tabTitle.textContent = HOST;
      els.loadingText.textContent = `Verbinde mit ${HOST} …`;
      showPage('loading');
      Buddy.react('happy', 1400);
      Buddy.say({ text: 'Richtig! 🎉 Der Browser klopft jetzt bei deiner Storage Box an…' });
      later(next, 1700);
      return;
    }
    let text;
    if (!value) text = 'Die Adresszeile ist noch leer. Tippe zuerst die Adresse ein. 🐾';
    else if (value.includes('storagebox') || value.includes('storage-box') || value.startsWith(BOX.slice(0, 2))) text = `Fast! 🧐 Da hat sich ein kleiner Fehler eingeschlichen. Vergleiche Buchstabe für Buchstabe:\n\`${HOST}\``;
    else text = `Schnüffel… das riecht nicht nach deiner Storage Box. 🤔 Die Adresse endet immer auf \`.your-storagebox.de\`:\n\`${HOST}\``;
    Buddy.say({ mood: 'think', moodMs: 2200, text, buttons: [{ label: 'Tipp es für mich ein', onClick: autoType }] });
  });

  /* ---------- 4. Anmelden ---------- */

  let shyRemarkShown = false;

  function login() {
    showPanel('browser');
    resetBrowser();
    els.address.value = `https://${HOST}`;
    els.address.readOnly = true;
    els.tabTitle.textContent = HOST;
    showPage('login');
    els.authUser.value = '';
    els.authPass.value = '';
    shyRemarkShown = false;
    const help = () => {
      Buddy.highlight(els.authForm);
      Buddy.say({
        target: els.authForm,
        text: 'Jetzt fragt der Browser, wer du bist. 🔐 Tippe deinen **Benutzernamen** und dein **Passwort** ein und klicke auf **Anmelden**.\n\n⚠️ Zum Üben bitte **nicht dein echtes Passwort** benutzen – tippe einfach `wuff`.',
        buttons: [{ label: 'Was ist mein Benutzername?', onClick: userHelp }]
      });
    };
    Buddy.setHelp(help);
    help();
  }

  function userHelp() {
    Buddy.say({
      mood: 'think',
      text: `Dein Benutzername ist der **Anfang der Adresse** – also alles vor dem ersten Punkt:\n\`${BOX}\``,
      buttons: [{ label: 'Danke, Coco!', primary: true, onClick: () => els.authUser.focus() }]
    });
  }

  els.authPass.addEventListener('focus', () => {
    if (stepIndex !== 3) return;
    Buddy.setBase('shy');
    if (!shyRemarkShown) {
      shyRemarkShown = true;
      Buddy.say({ text: 'Ich halte mir die Augen zu – ich schau nicht hin! 🙈\nTippe das Passwort und klicke dann auf **Anmelden**.' });
    }
  });
  els.authPass.addEventListener('blur', () => { if (stepIndex === 3) Buddy.setBase('idle'); });

  $('#auth-cancel').addEventListener('click', () => {
    if (stepIndex !== 3) return;
    Buddy.say({
      mood: 'shake',
      moodMs: 1000,
      text: 'Hoppla! Du hast auf **Abbrechen** geklickt. Kein Problem, ich halte das Fenster für dich offen. 🐾 Klicke stattdessen auf **Anmelden**.'
    });
  });

  els.authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (stepIndex !== 3) return;
    const user = els.authUser.value.trim().toLowerCase();
    let text = null;
    if (!user) text = 'Das Feld **Nutzername** ist noch leer. Klicke hinein und tippe deinen Benutzernamen ein.';
    else if (user !== BOX) text = `Hmm, dieser Benutzername passt nicht. 🧐 Er ist der Anfang der Adresse:\n\`${BOX}\``;
    else if (els.authPass.value !== 'wuff') text = 'Verwende für diese Übung nur das Passwort `wuff`. Dein echtes Passwort brauchst du hier nicht. 🐾';
    if (text) {
      els.authPass.value = '';
      Buddy.say({ mood: 'think', moodMs: 2000, text, buttons: [{ label: 'Was ist mein Benutzername?', onClick: userHelp }] });
      return;
    }
    els.authPass.blur();
    els.authPass.value = '';
    Buddy.setBase('idle');
    Buddy.highlight(null);
    els.loadingText.textContent = 'Anmeldung läuft …';
    showPage('loading');
    Buddy.react('happy', 1400);
    Buddy.say({ text: 'Tür auf! 🚪 Du bist angemeldet.' });
    later(next, 1500);
  });

  /* ---------- 5. Datei finden ---------- */

  function files() {
    showPanel('browser');
    resetBrowser();
    els.address.value = `https://${HOST}/`;
    els.address.readOnly = true;
    els.tabTitle.textContent = 'Index of /';
    showPage('index');
    const help = () => {
      Buddy.highlight(null);
      Buddy.say({
        target: els.listing,
        mood: 'sniff',
        moodMs: 2400,
        text: `Schnupper, schnupper… 👃 Das sind alle Dateien auf deiner Storage Box!\nKlicke auf den blauen Namen:\n**${FILE}**`,
        buttons: [{ label: 'Ich finde sie nicht', onClick: findHelp }]
      });
    };
    Buddy.setHelp(help);
    help();
  }

  function findHelp() {
    const row = $('tr[data-target]', els.listing);
    Buddy.highlight(row);
    Buddy.say({
      target: row,
      mood: 'excited',
      text: `Hier ist sie! 🐾 Ich habe sie für dich markiert. Klicke auf **${FILE}**.`
    });
  }

  function onFileClick(entry) {
    if (stepIndex !== 4) return;
    if (entry.name === FILE) { next(); return; }
    const text = entry.folder
      ? `**${entry.name}** ist ein **Ordner** – so etwas wie eine Schublade. Da ist unsere Datei nicht drin. Wir suchen **${FILE}**.`
      : `Das ist **${entry.name}** – fast! 😄 Wir suchen aber **${FILE}**.`;
    Buddy.say({ mood: 'think', moodMs: 2000, text, buttons: [{ label: 'Zeig sie mir', primary: true, onClick: findHelp }] });
  }

  /* ---------- 6. Herunterladen ---------- */

  let dlDone = false;

  function setProgress(p) {
    const circumference = 2 * Math.PI * 17;
    els.ring.style.strokeDasharray = String(circumference);
    els.ring.style.strokeDashoffset = String(circumference * (1 - p));
    els.dlBar.style.width = `${Math.round(p * 100)}%`;
    els.dlStatus.textContent = p < 1 ? `${(48.2 * p).toFixed(1).replace('.', ',')} MB von 48,2 MB` : '48,2 MB • Fertig ✅';
  }

  function download() {
    showPanel('browser');
    els.address.value = `https://${HOST}/`;
    els.address.readOnly = true;
    showPage('index');
    resetBrowser();
    dlDone = false;
    els.dlBtn.hidden = false;
    els.dlFolder.disabled = true;
    els.dlName.disabled = true;
    setProgress(0);

    Buddy.setBase('fetch');
    Buddy.setHelp(() => Buddy.say({ text: 'Ich hole die Datei gerade! 🎾 Oben rechts siehst du, wie weit der Download ist.' }));
    Buddy.say({ target: els.dlBtn, point: false, text: 'Ich hol sie dir! 🎾 Dein Browser lädt die Datei jetzt herunter. Oben rechts siehst du, wie weit er ist.' });

    const start = performance.now();
    const duration = 4200;
    const tick = () => {
      if (stepIndex !== 5) return;
      const p = Math.min(1, (performance.now() - start) / duration);
      setProgress(p);
      if (p < 1) { downloadFrame = requestAnimationFrame(tick); return; }
      downloadFrame = null;
      dlDone = true;
      els.dlFolder.disabled = false;
      els.dlName.disabled = false;
      els.dlBtn.classList.add('done', 'pulse');
      Buddy.setBase('idle');
      Buddy.react('happy', 1600);
      const help = () => {
        if (!els.dlPanel.hidden) { panelHelp(); return; }
        Buddy.highlight(els.dlBtn);
        Buddy.say({ target: els.dlBtn, text: 'Fertig! ✅ Klicke oben rechts auf den **Pfeil nach unten** ⬇, um deine Datei zu sehen.' });
      };
      Buddy.setHelp(help);
      help();
    };
    downloadFrame = requestAnimationFrame(tick);
  }

  function panelHelp() {
    Buddy.highlight(els.dlFolder);
    Buddy.say({
      target: els.dlPanel,
      text: 'Da ist sie! 🐩 Klicke auf **Im Ordner anzeigen** 📂. Bei einem echten Download öffnet sich dann der Ordner, in dem deine Datei liegt.'
    });
  }

  els.dlBtn.addEventListener('click', () => {
    if (stepIndex !== 5) return;
    els.dlPanel.hidden = !els.dlPanel.hidden;
    els.dlBtn.setAttribute('aria-expanded', String(!els.dlPanel.hidden));
    els.dlBtn.classList.remove('pulse');
    if (els.dlPanel.hidden) return;
    if (dlDone) panelHelp();
    else Buddy.say({ text: 'Fast fertig… gleich hab ich sie! 🐾' });
  });

  const finishDownload = () => { if (stepIndex === 5 && dlDone) next(); };
  els.dlFolder.addEventListener('click', finishDownload);
  els.dlName.addEventListener('click', finishDownload);

  /* ---------- 7. Geschafft ---------- */

  function done() {
    showPanel('done');
    confetti();
    const help = () => Buddy.say({
      target: $('#cheatsheet'),
      mood: 'spin',
      moodMs: 1300,
      title: 'Du hast es geschafft! 🎉',
      text: 'Die Übung ist geschafft! Bei einem echten Download findest du die Datei meistens im Ordner **Downloads**. Gut gemacht! 🐩💛',
      buttons: [
        { label: 'Danke, Coco! ❤️', primary: true, onClick: thanks },
        { label: 'Spickzettel drucken 🖨️', onClick: () => window.print() },
        { label: 'Nochmal üben', onClick: () => goTo(2) }
      ]
    });
    Buddy.setHelp(help);
    help();
  }

  function thanks() {
    Buddy.say({
      mood: 'happy',
      moodMs: 2400,
      text: 'Wuff wuff! ❤️ Gern geschehen! Ich mach jetzt ein kleines Nickerchen. Klick mich an, wenn du mich wieder brauchst.',
      buttons: [{ label: 'Schlaf gut, Coco!', primary: true, onClick: () => Buddy.sleep() }]
    });
  }

  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#E07A3F', '#F2B27A', '#4CAF7A', '#2F6FDE', '#F5C542', '#E86A92'];
    for (let i = 0; i < 60; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      if (i % 5 === 0) { piece.textContent = '🐾'; piece.classList.add('paw'); } else piece.style.background = colors[i % colors.length];
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.animationDelay = `${Math.random() * 0.8}s`;
      piece.style.animationDuration = `${2.4 + Math.random() * 1.6}s`;
      piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 200}px`);
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 5000);
    }
  }

  $('#print-btn').addEventListener('click', () => window.print());
  $('#again-btn').addEventListener('click', () => goTo(2));
  $('#restart').addEventListener('click', () => {
    mac.reset();
    STEPS = BROWSER_STEPS;
    maxReached = 0;
    $('.brand p').textContent = 'Übungs-Tutorial für die Hetzner Storage Box';
    renderStepper();
    goTo(0);
  });

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const source = document.getElementById(button.dataset.copy);
      const text = source instanceof HTMLTextAreaElement ? source.value : source.textContent;
      const status = $('#copy-status');
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard API nicht verfügbar');
        await navigator.clipboard.writeText(text);
        status.textContent = 'Kopiert! Im echten Terminal mit ⌘ + V einfügen.';
      } catch (err) {
        console.warn('Befehl konnte nicht in die Zwischenablage kopiert werden.', err);
        if (source instanceof HTMLTextAreaElement) { source.focus(); source.select(); }
        else {
          const range = document.createRange();
          range.selectNodeContents(source);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
        }
        status.textContent = 'Automatisches Kopieren ist nicht verfügbar. Der Befehl ist markiert: Drücke ⌘ + C und im Terminal ⌘ + V.';
      }
      status.hidden = false;
    });
  });

  /* ---------- Start ---------- */

  Buddy.init({ name: 'Coco' });
  renderStepper();
  goTo(0);
})();
