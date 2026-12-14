# Coco hilft: Datei aus einer Storage Box herunterladen

Coco ist ein animierter Zwergpudel, der durch einen simulierten Download aus einer Hetzner Storage Box führt. Klick auf Coco, um den nächsten Schritt erklärt zu bekommen oder Coco schlafen zu legen. Unter **Mach ein Kunststück!** kannst du Pirouette, Hüpfen, Schütteln oder eine Rolle auswählen. Am Ende gibt es einen druckbaren Spickzettel.

Zieh einen Keks aus dem Leckerli-Eimer am unteren Bildschirmrand auf Coco. Du kannst den Eimer auch anklicken, antippen oder mit der Tastatur aktivieren, um Coco direkt zu füttern.

## Zwei Lernpfade

- **Im Browser:** Das bisherige Tutorial für eine einzelne Datei, mit simulierter Anmeldung und Download.
- **Auf dem Mac mit rsync:** Terminal über Spotlight öffnen, `rsync --version` prüfen, Zielordner und Storage-Box-Adresse bestätigen, Befehl kopieren und unsichtbare Passwort-Eingabe üben.

Beim Zielordner zeigt Coco nur den Finder-Tipp: Ordner markieren und seinen Pfad mit **⌥ + ⌘ + C** kopieren. Der Nutzer fügt den Pfad in das Eingabefeld ein; dieser wird nach der Bestätigung in den rsync-Befehl und den abschließenden Spickzettel übernommen. Eine statische Webseite kann weder Terminal/Finder öffnen noch den absoluten Mac-Pfad oder die rsync-Installation auslesen. Es werden keine lokalen Verzeichnisse gelesen.

Der generierte Befehl legt den Zielordner an und lädt den gesamten zugänglichen Account-Inhalt über SSH-Port **23** mit rsync herunter. SSH-Unterstützung und äußere Erreichbarkeit müssen bei Hetzner aktiviert sein. Passwörter stehen niemals im Befehl; die Webseite übt ausschließlich mit `wuff`. Fingerabdrücke zuerst vertrauenswürdig prüfen. Der Befehl enthält kein `--delete`, kann aber gleichnamige lokale Dateien ersetzen. Nur das Ausführen im echten Terminal verändert Dateien.

## Lokal ausprobieren

Öffne `index.html` im Browser. Es muss nichts installiert oder gebaut werden. Die Demo nutzt den Beispielbenutzernamen `u123456` und das Übungspasswort `wuff`. Gib keine echten Zugangsdaten ein: Die Anmeldung und der Download werden nur im Browser nachgespielt.

## Auf GitHub Pages veröffentlichen

1. Lade `index.html`, `css/`, `js/` und `.nojekyll` ins Hauptverzeichnis deines GitHub-Repositories.
2. Wähle im Repository **Settings → Pages → Build and deployment** die Option **Deploy from a branch**.
3. Wähle den Branch mit den Dateien (meist `main`) und den Ordner **/ (root)**. Nach der Veröffentlichung zeigt GitHub dort den Link.

Für die echte Storage Box müssen [HTTPS-Zugriff und äußere Erreichbarkeit](https://docs.hetzner.com/de/storage/storage-box/access/access-overview/) aktiviert sein. Der Übungsbrowser ist nicht mit Hetzner verbunden.

## Tests

Mit Node.js: `node --test tests/rsync-command.test.cjs`. Die Tests prüfen Host-/Pfadvalidierung und tatsächliche Shell-Argumente ohne Dateizugriffe oder Netzwerkverbindung.
