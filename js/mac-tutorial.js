(function () {
  'use strict';

  window.MacTutorial = {
    create({ showPanel, next, exampleHost, confetti }) {
      const $ = (selector) => document.querySelector(selector);
      const state = { folder: '', url: '', demo: false };
      let active = '';

      function guide(panel, card, text, buttons = [], mood) {
        active = panel;
        showPanel(panel);
        const help = () => Buddy.say({ target: $(card), text, buttons, mood });
        Buddy.setHelp(help);
        help();
      }

      function error(selector, message) {
        const el = $(selector);
        el.textContent = message;
        el.hidden = !message;
      }

      $('#mac-folder-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (active !== 'mac-folder') return;
        let folder;
        try { folder = RsyncCommand.path($('#mac-target-path').value); }
        catch (err) { error('#mac-folder-error', err.message); return; }
        state.folder = folder;
        error('#mac-folder-error', '');
        next();
      });

      $('#spotlight-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (active !== 'mac-terminal') return;
        if ($('#spotlight-input').value.trim().toLowerCase() !== 'terminal') {
          error('#spotlight-error', 'Tippe „Terminal“ in die Spotlight-Suche. Das echte Spotlight öffnest du mit ⌘ + Leertaste.');
          return;
        }
        error('#spotlight-error', '');
        $('#terminal-opened').hidden = false;
        Buddy.say({ mood: 'happy', text: 'Da ist das Terminal! 🐾 Diese Vorschau führt nichts aus. Öffne auf deinem Mac die echte App genauso über Spotlight.', buttons: [{ label: 'Weiter: rsync prüfen', primary: true, onClick: next }] });
      });
      $('#mac-terminal-next').addEventListener('click', () => { if (active === 'mac-terminal') next(); });
      $('#rsync-check-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const correct = $('#rsync-check-input').value.trim() === 'rsync --version';
        $('#rsync-check-output').textContent = correct
          ? 'rsync version 2.6.9  protocol version 29\n(Beispielausgabe, nicht von deinem Mac gelesen.)'
          : 'Zum Üben bitte genau rsync --version eintippen. Hier werden keine Befehle ausgeführt.';
        Buddy.say({ mood: correct ? 'happy' : 'think', text: correct ? 'Eine Versionsnummer bedeutet: rsync ist da. Prüfe das auch in deinem echten Terminal.' : 'Fast! Tippe `rsync --version` – zwischen rsync und den beiden Minuszeichen steht ein Leerzeichen.' });
      });
      $('#mac-check-next').addEventListener('click', () => { if (active === 'mac-check') next(); });
      $('#rsync-missing').addEventListener('click', () => {
        $('#rsync-install-help').hidden = false;
        Buddy.say({ mood: 'think', text: 'rsync fehlt? Wenn du Homebrew schon nutzt, kannst du im echten Terminal `brew install rsync` ausführen. Sonst lass dir beim Einrichten helfen. Du kannst hier trotzdem weiter üben.' });
      });

      $('#mac-example-address').addEventListener('click', () => {
        state.demo = true;
        $('#mac-address-input').value = exampleHost;
        $('#mac-ssh-ready').checked = true;
        $('#mac-address-form').requestSubmit();
      });
      $('#mac-address-input').addEventListener('input', () => { state.demo = false; });
      $('#mac-address-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (active !== 'mac-address') return;
        try { RsyncCommand.address($('#mac-address-input').value); }
        catch (err) { error('#mac-address-error', err.message); return; }
        state.url = $('#mac-address-input').value.trim();
        error('#mac-address-error', '');
        next();
      });
      $('#mac-command-next').addEventListener('click', () => { if (active === 'mac-command') next(); });

      $('#mac-fingerprint-next').addEventListener('click', () => {
        $('#mac-password-form').hidden = false;
        $('#mac-password-input').focus();
      });
      $('#mac-password-input').addEventListener('focus', () => {
        if (active !== 'mac-password') return;
        Buddy.setBase('shy');
        Buddy.say({ text: 'Ich schau nicht hin! 🙈 Im Terminal siehst du beim Passwort weder Buchstaben noch Sternchen. Hier üben wir nur mit `wuff` – danach Enter.' });
      });
      $('#mac-password-input').addEventListener('blur', () => { if (active === 'mac-password') Buddy.setBase('idle'); });
      $('#mac-password-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (active !== 'mac-password') return;
        const input = $('#mac-password-input');
        const valid = input.value === 'wuff';
        input.value = '';
        if (!valid) {
          error('#mac-password-error', 'Hier bitte ausschließlich das Übungspasswort wuff eingeben. Dein echtes Passwort gehört nur ins echte Terminal.');
          return;
        }
        input.blur();
        error('#mac-password-error', '');
        next();
      });
      $('#mac-print').addEventListener('click', () => window.print());

      const steps = [
        { id: 'mac-terminal', label: 'Terminal', enter() {
          $('#terminal-opened').hidden = true;
          error('#spotlight-error', '');
          guide('mac-terminal', '#mac-terminal-card', 'Auf dem Mac starten wir mit **⌘ + Leertaste**. Tippe **Terminal** ein und drücke Enter. Probier es hier in der Spotlight-Vorschau!', [], 'point');
        } },
        { id: 'mac-check', label: 'rsync prüfen', enter() {
          guide('mac-check', '#mac-check-card', 'Kopiere `rsync --version` in dein **echtes Terminal**. Eine Versionsnummer zeigt: rsync ist installiert. Die Webseite kann deinen Mac nicht selbst prüfen.');
        } },
        { id: 'mac-folder', label: 'Zielordner', enter() {
          $('#mac-target-path').value = state.folder;
          error('#mac-folder-error', '');
          guide('mac-folder', '#mac-folder-card', 'Wo darf ich die Daten ablegen? 📂 Markiere deinen Zielordner im **Finder** und kopiere seinen Pfad mit **⌥ + ⌘ + C**. Füge ihn hier ein – ich übernehme ihn in deinen rsync-Befehl.');
        } },
        { id: 'mac-address', label: 'Adresse', enter() {
          error('#mac-address-error', '');
          guide('mac-address', '#mac-address-card', 'Gib deine **Storage-Box-URL** ein, ohne Passwort. Für rsync müssen **SSH-Unterstützung und äußere Erreichbarkeit** aktiviert sein. Wir benutzen Port **23**.');
        } },
        { id: 'mac-command', label: 'Befehl', enter() {
          $('#mac-command-output').value = RsyncCommand.command(state.url, state.folder);
          $('#mac-command-demo').hidden = !state.demo;
          guide('mac-command', '#mac-command-card', 'Der Befehl ist fertig – **ohne Passwort**. Er kopiert alle zugänglichen Daten deiner Box in den bestätigten Ordner. Kopiere ihn und füge ihn im echten Terminal mit **⌘ + V** ein. Erst Enter startet den echten Download.');
        } },
        { id: 'mac-password', label: 'Passwort', enter() {
          $('#mac-password-form').hidden = true;
          $('#mac-password-input').value = '';
          error('#mac-password-error', '');
          const { user, host } = RsyncCommand.address(state.url);
          $('#mac-password-prompt').textContent = `${user}@${host}'s password:`;
          guide('mac-password', '#mac-password-card', 'Beim ersten Verbinden zuerst den **Server-Fingerabdruck prüfen**! Danach fragt das echte Terminal nach dem Passwort. Hier üben wir die unsichtbare Eingabe mit `wuff`.');
        } },
        { id: 'mac-done', label: 'Bereit', enter() {
          $('#mac-final-path').textContent = state.folder;
          $('#mac-final-command').value = RsyncCommand.command(state.url, state.folder);
          confetti();
          guide('mac-done', '#mac-cheatsheet', 'Gut gemacht! 🐾 Du bist bereit für den Mac. Die Webseite hat **keinen Download ausgeführt**. Im echten Terminal auf Fehlermeldungen achten und danach die Dateien im Zielordner prüfen.', [], 'happy');
        } }
      ];

      return {
        steps,
        reset() {
          state.folder = '';
          state.url = '';
          state.demo = false;
          active = '';
          $('#spotlight-input').value = '';
          $('#rsync-check-input').value = '';
          $('#rsync-check-output').textContent = '';
          $('#rsync-install-help').hidden = true;
          $('#mac-target-path').value = '';
          $('#mac-address-input').value = '';
          $('#mac-ssh-ready').checked = false;
          $('#mac-password-input').value = '';
        }
      };
    }
  };
})();
