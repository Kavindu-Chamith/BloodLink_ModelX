// Run after staging and before committing this supplied project baseline.
const cp = require('node:child_process');
const root = require('node:path').resolve(__dirname, '..');
function git(args) { return cp.execFileSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true }); }
if (git(['branch', '--show-current']).trim() !== 'jayami') throw Error('Commit this handoff only on jayami.');
const files = git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z']).split('\0').filter(Boolean);
for (const file of files) {
  if (/(^|\/)(\.qa-private|private|node_modules|uploads|\.expo|\.npm-cache)\//.test(file)
    || /(^|\/)\.env(?:\.|$)/.test(file) && !/\.example$/.test(file)
    || /\.(dump|zip|pem|key|log)$/i.test(file)
    || /\.sql$/i.test(file) && !/^database\/(schema|migration_\d+[^/]*)\.sql$/.test(file)
    || /tools\/postgresql\//.test(file)) throw Error('Private/generated file staged: ' + file);
  if (/\.(?:[cm]?[jt]sx?|json|sql|md|txt|example|ya?ml)$/.test(file)) {
    const text = git(['show', ':' + file]);
    if (/AIza[0-9A-Za-z_-]{30,}/.test(text) || /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(text)) throw Error('Possible secret staged: ' + file);
  }
}
console.log('Staged-file check passed for ' + files.length + ' added/modified files on jayami. Review git diff --cached before committing.');
