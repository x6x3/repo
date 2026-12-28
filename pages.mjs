import { readFileSync, writeFileSync } from 'node:fs';

const site = 'https://x6x3.github.io/repo/';
const pack = readFileSync('Packages', 'utf8').trim().split('\n\n').map((part) => Object.fromEntries(part.split('\n').filter((row) => /^\S+: /.test(row)).map((row) => [row.slice(0, row.indexOf(':')), row.slice(row.indexOf(':') + 2)])));
const jail = { 'iphoneos-arm64': 'Rootless', 'iphoneos-arm': 'Rootful', 'iphoneos-arm64e': 'RootHide' };
const list = JSON.parse(readFileSync('list.json', 'utf8')).map((item) => {
  const vers = item.log[0][0];
  const debs = Object.keys(jail).flatMap((arch) => pack.filter((one) => one.Package === item.id && one.Architecture === arch && one.Version === vers));
  if (!debs.length) throw new Error(`No package for ${item.id} ${vers}`);
  return { ...item, vers, debs, name: debs[0].Name };
});
const tool = list.filter((item) => item.kind === 'tweak');
const apps = list.filter((item) => item.kind === 'app');

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hex = (code) => code.toString(16).padStart(2, '0');
const many = (size, word) => (size ? `${size} ${word}${size > 1 ? 's' : ''}` : 'None yet');
const icon = (item, side) => `<img src="/repo/icons/${item.slug}.png" alt="" width="${side}" height="${side}">`;

const title = (text) => {
  let pos = 0;
  const word = (part) => `<span class="name">${[...part].map((char) => `<span style="--n:${pos++}"><i>${hex(char.codePointAt(0))}</i><b>${esc(char)}</b></span>`).join('')}</span>`;
  return `<h1 aria-label="${esc(text)}"><span aria-hidden="true">${text.split(' ').map(word).join(' ')}</span></h1>`;
};

const mark = '<svg viewBox="0 0 256 256" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="31" stroke-linecap="round"><ellipse cx="110" cy="57" rx="29" ry="37"/><path d="M126.8 168.2L55 137M126.8 168.2L207 82M126.8 168.2L62 238M126.8 168.2L189 238"/></svg>';
const man = '<svg class="man" viewBox="0 0 256 256" aria-hidden="true"><g class="rest"><ellipse class="zero" cx="110" cy="57" rx="29" ry="37"/><path d="M126.8 168.2L55 137M126.8 168.2L62 238M126.8 168.2L189 238"/><path class="hand" d="M126.8 168.2L207 82"/></g></svg>';
const add = `<div class="add"><button type="button" data-copy="${site}" aria-label="Copy ${site}"><code>${site.slice(8, -1)}</code><span aria-live="polite">Copy</span></button><a href="sileo://source/${site}">Add to Sileo</a><a href="zbra://sources/add/${site}">Add to Zebra</a></div>`;

const page = (path, name, desc, here, main) => writeFileSync(path, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#090a0b">
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${site}${path.replace('index.html', '')}">
<title>${esc(name)}</title>
<link rel="icon" href="/repo/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/repo/CydiaIcon.png">
<link rel="stylesheet" href="/repo/site.css">
<script type="module" src="/repo/site.js"></script>
</head>
<body>
<nav class="top" aria-label="Main"><a href="/repo/"${here === 'home' ? ' aria-current="page"' : ''}>${mark}x6x3 repo</a><a href="/repo/tweaks/"${here === 'tweak' ? ' aria-current="page"' : ''}>Tweaks</a><a href="/repo/apps/"${here === 'app' ? ' aria-current="page"' : ''}>Apps</a></nav>
<main>
${main}
</main>
<footer class="foot"><a href="/">x6x3.github.io</a></footer>
</body>
</html>
`);

const lead = list[0];
const byte = readFileSync(lead.debs[0].Filename).subarray(0, 192);
const char = (code) => code > 32 && code < 127;
const text = [...byte].map((code, pos) => {
  let from = pos;
  let to = pos;
  while (from > 0 && char(byte[from - 1])) from--;
  while (to < byte.length && char(byte[to])) to++;
  return char(code) && to - from > 2;
});
const wall = [...byte].map((code, pos) => (text[pos] ? `<span style="--n:${pos}"><i>${hex(code)}</i><b>${esc(String.fromCharCode(code))}</b></span>` : `<span>${hex(code)}</span>`)).join('');

page('index.html', 'x6x3 repo', 'Tweaks and apps by x6x3 for jailbroken iPhones, for Sileo and Zebra.', 'home', `<section class="hero"><div>
${title('x6x3 repo')}
<p>What I make for jailbroken iPhones.</p>
${add}
</div>
<div class="box">${man}<div class="hex" aria-hidden="true">${wall}</div><p>The first ${byte.length} bytes of ${esc(lead.name)}.</p></div></section>
<div class="pick">
<a href="/repo/tweaks/"><span class="pile">${tool.map((item) => icon(item, 72)).join('')}</span><h2>Tweaks</h2><p>${many(tool.length, 'tweak')}</p></a>
<a href="/repo/apps/"><span class="pile">${apps.map((item) => icon(item, 72)).join('') || '<span class="none"></span>'}</span><h2>Apps</h2><p>${many(apps.length, 'app')}</p></a>
</div>`);

const rows = (part) => `<ul class="list">${part.map((item, pos) => `<li style="--n:${pos}"><a href="/repo/${item.slug}.html">${icon(item, 80).replace('<img', `<img style="view-transition-name:${item.slug}"`)}<div><h3>${esc(item.name)}</h3><p>${esc(item.line)}</p></div><small>${item.vers}</small></a></li>`).join('')}</ul>`;
page('tweaks/index.html', 'Tweaks · x6x3 repo', 'Tweaks by x6x3 for jailbroken iPhones.', 'tweak', `<div class="open">${title('Tweaks')}<p>They change apps that are already on your iPhone.</p>${add}</div>\n${rows(tool)}`);
page('apps/index.html', 'Apps · x6x3 repo', 'Apps by x6x3 for jailbroken iPhones.', 'app', `<div class="open">${title('Apps')}<p>${apps.length ? 'They get their own icon on your Home Screen.' : 'There are no apps here yet.'}</p>${add}</div>\n${apps.length ? rows(apps) : ''}`);

for (const item of list) {
  const part = item.parts.length ? `<section class="sect"><h2>Features</h2><ul class="part">${item.parts.map(([name, rows]) => `<li><strong>${esc(name)}</strong>:<ul>${rows.map((row) => `<li>${esc(row)}</li>`).join('')}</ul></li>`).join('')}</ul></section>` : '';
  const debs = item.debs.map((one) => `<li><a href="/repo/${one.Filename}">${jail[one.Architecture]}</a><span>${one.Size < 1e6 ? `${Math.round(one.Size / 1000)} KB` : `${Math.round(one.Size / 1e6)} MB`}</span></li>`).join('');
  page(`${item.slug}.html`, `${item.name} · x6x3 repo`, item.line, item.kind, `<header class="head">${icon(item, 128).replace('<img', `<img style="view-transition-name:${item.slug}"`)}<div>${title(item.name)}<p>${esc(item.line)}</p></div></header>
<div class="text">${item.text.map((row) => `<p>${esc(row)}</p>`).join('')}</div>
${add}
${part}
<section class="sect"><h2>Packages</h2><ul class="get">${debs}</ul><p class="note" style="margin-top:20px">Version ${item.vers}, for ${esc(item.needs)}.${item.source ? ` <a href="${item.source}">Source on GitHub</a>` : ''}</p></section>
<section class="sect"><h2>Changes</h2><ul class="get">${item.log.map(([vers, body]) => `<li>${esc(body)}<span>${vers}</span></li>`).join('')}</ul></section>${item.about ? `\n<div class="add more"><a href="${item.about}">About ${esc(item.name)}</a></div>` : ''}${item.note ? `\n<p class="note">${esc(item.note)}</p>` : ''}`);

  const mark = (body) => ({ class: 'DepictionMarkdownView', markdown: body });
  const cell = (name, body) => ({ class: 'DepictionTableTextView', title: name, text: body });
  const line = { class: 'DepictionSeparatorView' };
  writeFileSync(`${item.slug}.json`, JSON.stringify({ minVersion: '0.1', ...(item.banner ? { headerImage: item.banner } : {}), class: 'DepictionTabView', tintColor: '#8a8f98', tabs: [
    { tabname: 'Details', class: 'DepictionStackView', views: [
      ...(item.about ? [{ class: 'DepictionTableButtonView', title: `About ${item.name}`, action: item.about }] : [mark([item.line, ...item.text].join('\n\n'))]),
      ...(item.parts.length ? [line, mark(item.parts.map(([name, rows]) => `**${name}**\n\n${rows.map((row) => `- ${row}`).join('\n')}`).join('\n\n'))] : []),
      line, cell('Version', item.vers), cell('Needs', item.needs), cell('Jailbreak', item.debs.map((one) => jail[one.Architecture]).join(', ')), cell('Developer', 'x6x3'),
      ...(item.source ? [{ class: 'DepictionTableButtonView', title: 'Source on GitHub', action: item.source }] : []),
      ...(item.note ? [mark(item.note)] : [])] },
    { tabname: 'Changes', class: 'DepictionStackView', views: [mark(item.log.map(([vers, body]) => `**${vers}**\n\n${body}`).join('\n\n'))] },
  ] }, null, 2) + '\n');
}
