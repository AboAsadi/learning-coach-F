'use strict';

const path = require('node:path');
const bridge = require('./bridge.cjs');

function githubSlug(address) {
  if (typeof address !== 'string') return null;
  let pathname;
  if (address.startsWith('git@github.com:')) pathname = address.slice('git@github.com:'.length);
  else {
    let url;
    try { url = new URL(address); } catch { return null; }
    if (url.hostname !== 'github.com' || url.port || url.search || url.hash || url.password) return null;
    if (url.protocol === 'https:' ? url.username !== '' : url.protocol !== 'ssh:' || url.username !== 'git') return null;
    pathname = url.pathname.slice(1);
  }
  const match = /^([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,100})$/i.exec(pathname.replace(/\.git$/, ''));
  return match && !['.', '..'].includes(match[2]) ? match.slice(1).join('/') : null;
}

function readmeMatches(text, expected) {
  return typeof text === 'string' && text.replace(/\r\n/g, '\n').trimEnd() === expected.trimEnd();
}

async function observeRepository(repository, workspace, proof) {
  if (!repository) return { slug: null, checks: {} };
  const { HEAD: head, indexChanges, remotes } = repository.state;
  const readme = path.join(workspace, bridge.file);
  let contents;
  if (head?.commit) {
    try { contents = await repository.show(head.commit, bridge.file); }
    catch { /* A missing committed README leaves content checks false. */ }
  }
  const initial = readmeMatches(contents, bridge.initial);
  const revised = readmeMatches(contents, bridge.revised);
  const staged = indexChanges.some(change => bridge.samePath(change.uri.fsPath, readme));
  const remote = remotes.find(item => item.name === head?.upstream?.remote);
  const fetchSlug = githubSlug(remote?.fetchUrl);
  const pushSlug = githubSlug(remote?.pushUrl ?? remote?.fetchUrl);
  const slug = fetchSlug && pushSlug?.toLowerCase() === fetchSlug.toLowerCase() ? fetchSlug : null;
  const synced = Boolean(slug && head?.upstream?.name === head?.name && head?.ahead === 0 && head?.behind === 0);
  const branch = head?.name === bridge.feature && revised;
  const main = head?.name === 'main';
  const review = Boolean(slug && proof?.slug.toLowerCase() === slug.toLowerCase() && proof.present);
  return { slug, checks: {
    initialize: true, stage: staged || initial || revised, commit: initial || revised,
    publish: main && synced && (initial || revised), branch, push: branch && synced,
    review, pull: main && synced && revised && review && proof.merged,
  } };
}

async function verifyPullRequest(slug, token, request = fetch) {
  // The token is used only against the fixed GitHub API host on the learner's explicit request.
  if (typeof slug !== 'string' || githubSlug(`https://github.com/${slug}`) !== slug || typeof token !== 'string' || !token) throw new Error('Invalid GitHub verification');
  const owner = slug.split('/')[0];
  const endpoint = new URL(`https://api.github.com/repos/${slug}/pulls`);
  endpoint.search = new URLSearchParams({ state: 'all', base: 'main', head: `${owner}:${bridge.feature}`, per_page: '30' });
  const result = await request(endpoint, {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
    redirect: 'error', signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw new Error('The practice pull request could not be read');
  const pulls = await result.json();
  if (!Array.isArray(pulls)) throw new Error('Unexpected GitHub response');
  const matches = pulls.filter(pr =>
    pr?.head?.ref === bridge.feature && pr?.base?.ref === 'main' &&
    [pr.head.repo, pr.base.repo].every(repo => typeof repo?.full_name === 'string' && repo.full_name.toLowerCase() === slug.toLowerCase()));
  const merged = matches.some(pr => typeof pr.merged_at === 'string' && Number.isFinite(Date.parse(pr.merged_at)));
  return { slug, present: merged || matches.some(pr => pr.state === 'open'), merged };
}

module.exports = { githubSlug, observeRepository, verifyPullRequest };
