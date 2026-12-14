(function (root) {
  'use strict';

  function address(value) {
    const match = /^(?:https:\/\/)?(u\d{3,12}(?:-sub\d{1,4})?)\.your-storagebox\.de\/?$/i.exec(value.trim());
    if (!match) throw new Error('Bitte gib nur deine Storage-Box-Adresse ein, z. B. https://u123456.your-storagebox.de – ohne Dateipfad oder Passwort.');
    const user = match[1].toLowerCase();
    return { user, host: `${user}.your-storagebox.de` };
  }

  function path(value) {
    const result = value.trim().replace(/\/+$/, '');
    if (!result.startsWith('/') || /[\x00-\x1f\x7f]/.test(result) ||
        result.split('/').slice(1).some((part) => !part || part === '.' || part === '..')) {
      throw new Error('Bitte bestätige einen vollständigen Mac-Ordnerpfad, z. B. /Users/coco/Downloads/Storage-Box. Verwende keinen Platzhalter, kein ~ und keine Zeilenumbrüche.');
    }
    return result;
  }

  const quote = (value) => "'" + value.replace(/'/g, "'\\''") + "'";

  function command(url, destination) {
    const { user, host } = address(url);
    const folder = path(destination);
    return `mkdir -p ${quote(folder)} && rsync --recursive --progress -e 'ssh -p 23' -- ${quote(`${user}@${host}:./`)} ${quote(folder + '/')}`;
  }

  const api = { address, path, command };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RsyncCommand = api;
})(globalThis);
