#!/usr/bin/env node
// Rebuild the People section and its avatars from the org's GitHub contributors.
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';

const ORG = 'astrine-works';
const SKIP = new Set(['.github', 'docs', 'website']); // not projects
const page = new URL('../public/index.html', import.meta.url);
const avatars = new URL('../public/assets/avatars/', import.meta.url);
const headers = process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};

// any failed request aborts before files are written, so an outage can't blank the section
async function get(url, init) {
	const res = await fetch(url, init);
	if (!res.ok) throw new Error(`${res.status} ${url}`);
	return res;
}

async function list(path) {
	const items = [];
	for (let n = 1; ; n++) {
		const res = await get(`https://api.github.com/${path}?per_page=100&page=${n}`, { headers });
		const batch = res.status === 204 ? [] : await res.json(); // 204: empty repo
		items.push(...batch);
		if (batch.length < 100) return items;
	}
}

const people = new Map();
for (const repo of await list(`orgs/${ORG}/repos`)) {
	if (repo.private || repo.fork || SKIP.has(repo.name)) continue;
	for (const { login, type, contributions, avatar_url } of await list(`repos/${ORG}/${repo.name}/contributors`)) {
		if (type !== 'User') continue;
		const person = people.get(login) ?? { login, avatar_url, total: 0, repos: [] };
		person.total += contributions;
		person.repos.push({ name: repo.name, contributions });
		people.set(login, person);
	}
}
if (!people.size) throw new Error('no contributors found');

const sorted = [...people.values()].sort((a, b) => b.total - a.total || a.login.localeCompare(b.login));
const files = await Promise.all(sorted.map(async ({ login, avatar_url }) => {
	const url = new URL(avatar_url);
	url.searchParams.set('s', '96');
	const res = await get(url);
	const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' }[res.headers.get('content-type')];
	if (!ext) throw new Error(`unknown avatar type for ${login}`);
	return { name: `${login}.${ext}`, data: Buffer.from(await res.arrayBuffer()) };
}));

const items = sorted.map(({ login, repos }, i) => {
	const tags = repos.sort((a, b) => b.contributions - a.contributions).map((r) => `<span>${r.name}</span>`).join('');
	return `\t\t\t<li><a href="https://github.com/${login}"><img src="/assets/avatars/${files[i].name}" alt="" width="48" height="48"><span><strong>${login}</strong><span class="tags">${tags}</span></span></a></li>\n`;
}).join('');

const html = await readFile(page, 'utf8');
const section = /(<!-- people:start -->\n)[\s\S]*?(\t*<!-- people:end -->)/;
if (!section.test(html)) throw new Error('people markers missing from index.html');

await Promise.all(files.map(({ name, data }) => writeFile(new URL(name, avatars), data)));
const keep = new Set(files.map((f) => f.name));
for (const name of await readdir(avatars)) {
	if (!keep.has(name)) await rm(new URL(name, avatars));
}
await writeFile(page, html.replace(section, (_, start, end) => start + items + end));
