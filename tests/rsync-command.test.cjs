const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { address, path, command } = require('../js/rsync-command.js');

test('accepts HTTPS and subaccounts, but rejects unrelated hosts and credentials', () => {
  assert.deepEqual(address(' https://U123456-sub2.your-storagebox.de/ '), {
    user: 'u123456-sub2', host: 'u123456-sub2.your-storagebox.de'
  });
  for (const value of ['https://evil.example', 'u123456.your-storagebox.de.evil.example', 'https://user:secret@u123456.your-storagebox.de', 'u123456.your-storagebox.de/file', 'u123456.your-storagebox.de\n;id']) {
    assert.throws(() => command(value, '/Users/coco/Downloads'));
  }
});

test('rejects ambiguous destinations instead of generating a command', () => {
  for (const value of ['/', '', '~/Downloads', 'Downloads', '/Users/../Downloads', '/Users//coco', '/Users/coco\nDownloads']) {
    assert.throws(() => path(value));
  }
});

test('shell keeps the destination literal, including spaces, quotes and substitutions', () => {
  const destination = "/Users/Coco's Mac/Downloads/$(echo INJECTED); `echo INJECTED`";
  const generated = command('u123456-sub2.your-storagebox.de', destination);
  // Stub both commands: exercise the shell parser without accessing files or the network.
  const stub = 'mkdir() { printf "%s\\n" "$@"; }; rsync() { printf "%s\\n" "$@"; }; ';
  const args = execFileSync('/bin/sh', ['-c', stub + generated], { encoding: 'utf8' }).trimEnd().split('\n');
  assert.deepEqual(args, [
    '-p', destination, '--recursive', '--progress', '-e', 'ssh -p 23', '--',
    'u123456-sub2@u123456-sub2.your-storagebox.de:./', destination + '/'
  ]);
});
