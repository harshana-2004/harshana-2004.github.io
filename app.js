/* Portfolio logic: renders config + linkedin.json + live GitHub data.
   No dependencies. All text is inserted with textContent (no innerHTML). */
(() => {
  'use strict';

  const C = window.PORTFOLIO_CONFIG || {};
  const G = Object.assign({
    sortBy: 'updated', maxRepos: 6, pinned: [], exclude: [], includeForks: false,
    includeArchived: false, cacheMinutes: 10, showContributionGraph: true, graphColor: '6d5efc'
  }, C.github || {});
  const API = 'https://api.github.com';
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- helpers ---------- */
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    kids.flat(Infinity).forEach(c => {
      if (c == null || c === false) return;
      el.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return el;
  };
  const clear = el => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
  const safeUrl = u => (typeof u === 'string' && /^https?:\/\//i.test(u)) ? u : null;
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';

  const LANG_COLORS = {
    Python: '#3572A5', JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#563d7c',
    'Jupyter Notebook': '#DA5B0B', Java: '#b07219', 'C++': '#f34b7d', C: '#8a8a8a', 'C#': '#178600',
    Go: '#00ADD8', Rust: '#dea584', Shell: '#89e051', PHP: '#4F5D95', Ruby: '#701516', Kotlin: '#A97BFF',
    Swift: '#F05138', Dart: '#00B4AB', R: '#198CE7', SQL: '#e38c00'
  };
  const colorFor = l => LANG_COLORS[l] ||
    `hsl(${[...l].reduce((a, c) => a + c.charCodeAt(0), 0) % 360} 60% 55%)`;

  const timeAgo = d => {
    const s = (Date.now() - new Date(d).getTime()) / 1000;
    for (const [u, sec] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]]) {
      if (s >= sec) { const n = Math.floor(s / sec); return `${n} ${u}${n > 1 ? 's' : ''} ago`; }
    }
    return 'just now';
  };

  /* ---------- theme ---------- */
  function initTheme() {
    const root = document.documentElement;
    const btn = $('#theme-toggle');
    const paint = () => {
      const dark = root.dataset.theme === 'dark';
      btn.textContent = dark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = dark ? '#0b0d17' : '#f7f8fc';
    };
    btn.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
      paint();
    });
    paint();
  }

  /* ---------- nav ---------- */
  function initNav() {
    const menu = $('#menu-toggle'), nav = $('#site-nav');
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', e => {
      if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
    });
    const links = [...nav.querySelectorAll('a')];
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            links.forEach(l => { l.classList.remove('active'); l.removeAttribute('aria-current'); });
            const a = map.get(en.target.id);
            if (a) { a.classList.add('active'); a.setAttribute('aria-current', 'true'); }
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------- reveal on scroll ---------- */
  let revealIO;
  function observeReveals() {
    const items = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
    revealIO = revealIO || new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(i => revealIO.observe(i));
  }

  /* ---------- static content from config ---------- */
  function renderStatic() {
    const name = C.name || 'Your Name';
    const firstWord = name.split(' ')[0];
    document.title = `${name} | ${(C.title || '').split('|')[0].trim() || 'Portfolio'}`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc && C.description) desc.content = C.description;

    $('#brand').replaceChildren(firstWord, h('span', {}, '.'));
    $('#hero-name').textContent = name;
    $('#hero-title').textContent = C.title || '';
    $('#hero-tagline').textContent = C.tagline || '';

    const ghUrl = `https://github.com/${C.githubUsername}`;
    const btns = $('#hero-buttons');
    btns.append(
      h('a', { class: 'btn primary', href: ghUrl, target: '_blank', rel: 'noopener' }, 'GitHub'),
      C.linkedinUrl && h('a', { class: 'btn', href: C.linkedinUrl, target: '_blank', rel: 'noopener' }, 'LinkedIn'),
      C.resumeUrl && h('a', { class: 'btn', href: C.resumeUrl, target: '_blank', rel: 'noopener' }, 'Resume'),
      h('a', { class: 'btn ghost', href: '#contact' }, 'Contact')
    );

    // About
    const paras = Array.isArray(C.bio) ? C.bio : [C.bio || ''];
    const about = $('#about-text');
    paras.filter(Boolean).forEach(p => about.append(h('p', {}, p)));
    about.append(h('ul', { class: 'facts' },
      C.location && h('li', {}, `📍 ${C.location}`),
      C.email && h('li', {}, `✉️ ${C.email}`)
    ));
    setPhoto(C.photo, C.photoAlt || `Portrait of ${name}`);

    $('#all-repos').href = ghUrl;
    if (C.linkedinUrl) $('#linkedin-full').href = C.linkedinUrl; else $('#linkedin-full').hidden = true;

    // Social links
    const social = $('#social-list');
    [
      ['GitHub', ghUrl],
      C.linkedinUrl && ['LinkedIn', C.linkedinUrl],
      C.email && ['Email', `mailto:${C.email}`]
    ].filter(Boolean).forEach(([label, href]) => {
      const ext = href.startsWith('http');
      social.append(h('li', {}, h('a', { href, target: ext ? '_blank' : null, rel: ext ? 'noopener' : null },
        h('span', {}, label), h('span', { 'aria-hidden': 'true' }, '↗'))));
    });

    $('#footer-text').textContent = `© ${new Date().getFullYear()} ${name}. Built with HTML, CSS and JavaScript.`;
    renderHeroCode([]);
  }

  function setPhoto(src, alt) {
    const frame = clear($('#photo'));
    if (src) frame.append(h('img', { src, alt, width: 280, height: 280, loading: 'lazy' }));
    else frame.append(h('span', { class: 'initials', role: 'img', 'aria-label': alt },
      (C.name || 'You').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()));
  }

  function renderHeroCode(stack) {
    const role = (C.title || 'Developer').split('|')[0].trim();
    const list = (stack.length ? stack : ['Python']).slice(0, 4).map(s => `"${s}"`).join(', ');
    const pre = clear($('#hero-code'));
    const k = t => h('span', { class: 'k' }, t), s = t => h('span', { class: 's' }, t);
    pre.append(
      k('class'), ' Developer:\n',
      '    name  = ', s(`"${C.name || 'Your Name'}"`), '\n',
      '    role  = ', s(`"${role}"`), '\n',
      '    stack = [', s(list), ']\n\n',
      '    ', k('def'), ' next_step(self):\n',
      '        ', k('return'), ' ', s('"Build something great."')
    );
  }

  /* ---------- LinkedIn data (linkedin.json) ---------- */
  async function loadLinkedIn() {
    let d;
    try {
      const res = await fetch('linkedin.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      d = await res.json();
    } catch (e) {
      ['#skills-grid', '#exp-list', '#edu-list', '#cert-list', '#ach-list'].forEach(sel =>
        $(sel).append(h('p', { class: 'muted' },
          'Could not load linkedin.json. If you opened index.html directly, run a local server (see README).')));
      return;
    }

    // Skills
    const grid = $('#skills-grid');
    (d.skills || []).forEach(g => grid.append(
      h('article', { class: 'card reveal' },
        h('h3', {}, h('span', { class: 'skill-icon', 'aria-hidden': 'true' }, g.icon || '•'), g.category),
        h('ul', { class: 'chips' }, (g.items || []).map(i => h('li', {}, i))))));
    const first = (d.skills || [])[0];
    if (first) renderHeroCode(first.items || []);

    // Timelines
    const timeline = (sel, list, titleKey, orgKey, subKey) => {
      const ol = $(sel);
      if (!list || !list.length) { ol.replaceWith(h('p', { class: 'muted' }, 'Nothing to show yet.')); return; }
      list.forEach(it => {
        const org = [it[orgKey], it.location].filter(Boolean).join(' · ');
        const sub = it[subKey] ? `${it[subKey]}` : '';
        ol.append(h('li', { class: 'reveal' },
          h('h4', {}, it[titleKey] || ''),
          org && h('div', { class: 'org' }, org),
          sub && h('div', { class: 'org muted' }, sub),
          h('div', { class: 'when' }, `${it.start || ''} – ${it.end || 'Present'}`),
          it.description && it.description.length && h('ul', {}, it.description.map(x => h('li', {}, x)))));
      });
    };
    timeline('#exp-list', d.experience, 'role', 'company');
    $('#edu-list') && (() => {
      const list = (d.education || []).map(e => ({
        ...e, degreeLine: [e.degree, e.field].filter(Boolean).join(', ')
      }));
      timeline('#edu-list', list, 'school', 'degreeLine');
    })();

    // Certifications
    const certs = $('#cert-list');
    (d.certifications || []).forEach(c => {
      const url = safeUrl(c.url);
      certs.append(h('article', { class: 'card reveal' },
        h('h3', {}, c.name),
        h('p', { class: 'muted' }, [c.issuer, c.date].filter(Boolean).join(' · ')),
        url && h('a', { class: 'link', href: url, target: '_blank', rel: 'noopener' }, 'View credential ↗')));
    });
    if (!certs.children.length) certs.append(h('p', { class: 'muted' }, 'Nothing to show yet.'));

    // Achievements
    const ach = $('#ach-list');
    (d.achievements || []).forEach(a => ach.append(
      h('article', { class: 'card reveal' },
        h('h3', {}, '🏆 ' + a.title),
        h('p', { class: 'muted' }, a.description || ''),
        a.date && h('small', { class: 'muted' }, a.date))));
    if (!ach.children.length) ach.append(h('p', { class: 'muted' }, 'Nothing to show yet.'));

    observeReveals();
  }

  /* ---------- GitHub (live) ---------- */
  async function cachedFetch(url) {
    const key = 'pf:' + url;
    const ttl = G.cacheMinutes * 60000;
    let stale = null;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const { t, d } = JSON.parse(raw);
        if (Date.now() - t < ttl) return { data: d, at: t };
        stale = { data: d, at: t };
      }
    } catch (e) {}
    try {
      const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) {
        if (stale) return stale;
        throw new Error(res.status === 403 || res.status === 429
          ? 'GitHub rate limit reached. Please try again in a little while.'
          : res.status === 404 ? 'GitHub user not found. Check githubUsername in config.js.'
          : `GitHub request failed (${res.status}).`);
      }
      const data = await res.json();
      const at = Date.now();
      try { localStorage.setItem(key, JSON.stringify({ t: at, d: data })); } catch (e) {}
      return { data, at };
    } catch (err) {
      if (stale) return stale;
      throw err;
    }
  }

  const skeletons = n => Array.from({ length: n }, () => h('div', { class: 'card skeleton', 'aria-hidden': 'true' }));

  async function loadGitHub() {
    const u = encodeURIComponent(C.githubUsername || '');
    const grid = $('#repo-grid');
    clear(grid).append(...skeletons(Math.min(G.maxRepos, 3)));
    grid.setAttribute('aria-busy', 'true');

    try {
      const [user, repos, events] = await Promise.all([
        cachedFetch(`${API}/users/${u}`),
        cachedFetch(`${API}/users/${u}/repos?per_page=100&sort=updated&type=owner`),
        cachedFetch(`${API}/users/${u}/events/public?per_page=100`).catch(() => ({ data: [], at: Date.now() }))
      ]);

      // Use the GitHub avatar if no photo is set
      if (!C.photo && user.data.avatar_url) setPhoto(user.data.avatar_url + '&s=400', C.photoAlt || `${C.name || 'Profile'} on GitHub`);

      const usable = repos.data.filter(r =>
        !G.exclude.includes(r.name) &&
        (G.includeForks || !r.fork) &&
        (G.includeArchived || !r.archived));

      renderStats(user.data, usable);
      renderRepos(usable);
      renderLanguages(usable);
      renderActivity(events.data);
      renderContribution();
      $('#gh-updated').textContent = `Data fetched ${timeAgo(Math.min(user.at, repos.at))}, refreshed on each visit.`;
    } catch (err) {
      clear(grid).append(h('div', { class: 'card error-box', style: 'grid-column:1/-1' },
        h('h3', {}, 'Could not load GitHub data'),
        h('p', { class: 'muted' }, err.message || 'Something went wrong.'),
        h('div', { class: 'btn-row', style: 'justify-content:center' },
          h('button', { class: 'btn', type: 'button', onclick: loadGitHub }, 'Try again'),
          h('a', { class: 'btn ghost', href: `https://github.com/${C.githubUsername}`, target: '_blank', rel: 'noopener' }, 'Open GitHub profile'))));
      ['#lang-chart', '#activity'].forEach(s => clear($(s)).append(h('p', { class: 'muted' }, 'Unavailable right now.')));
    } finally {
      grid.setAttribute('aria-busy', 'false');
      observeReveals();
    }
  }

  function renderStats(user, repos) {
    const stars = repos.reduce((a, r) => a + r.stargazers_count, 0);
    const forks = repos.reduce((a, r) => a + r.forks_count, 0);
    const box = clear($('#gh-stats'));
    [[user.public_repos, 'Public repos'], [user.followers, 'Followers'], [stars, 'Total stars'], [forks, 'Total forks']]
      .forEach(([v, l]) => box.append(h('div', { class: 'stat reveal' }, h('b', {}, v ?? 0), h('span', {}, l))));
  }

  function renderRepos(repos) {
    const byName = new Map(repos.map(r => [r.name.toLowerCase(), r]));
    const pinned = G.pinned.map(n => byName.get(String(n).toLowerCase())).filter(Boolean);
    const rest = repos.filter(r => !pinned.includes(r)).sort((a, b) =>
      G.sortBy === 'stars'
        ? b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at)
        : new Date(b.pushed_at) - new Date(a.pushed_at));
    const list = [...pinned, ...rest].slice(0, G.maxRepos);

    const grid = clear($('#repo-grid'));
    if (!list.length) {
      grid.append(h('div', { class: 'card', style: 'grid-column:1/-1' },
        h('p', { class: 'muted' }, 'No public repositories to show yet. Push a project to GitHub and it will appear here.')));
      return;
    }
    list.forEach(r => {
      const home = safeUrl(r.homepage);
      grid.append(h('article', { class: 'card repo reveal' },
        h('div', { class: 'repo-top' },
          h('h3', {}, h('a', { href: r.html_url, target: '_blank', rel: 'noopener' }, r.name)),
          pinned.includes(r) && h('span', { class: 'tag' }, 'pinned'),
          r.fork && h('span', { class: 'tag' }, 'fork')),
        h('p', { class: 'muted' }, r.description || 'No description yet.'),
        r.topics && r.topics.length && h('ul', { class: 'chips' }, r.topics.slice(0, 4).map(t => h('li', {}, t))),
        h('div', { class: 'repo-meta' },
          r.language && h('span', {}, h('i', { class: 'dot', style: `background:${colorFor(r.language)}` }), r.language),
          h('span', { title: 'Stars' }, `★ ${r.stargazers_count}`),
          h('span', { title: 'Forks' }, `⑂ ${r.forks_count}`),
          h('span', { class: 'muted' }, `Updated ${timeAgo(r.pushed_at || r.updated_at)}`)),
        home && h('a', { class: 'link', href: home, target: '_blank', rel: 'noopener' }, 'Live demo ↗')));
    });
  }

  function renderLanguages(repos) {
    const box = clear($('#lang-chart'));
    const counts = {};
    repos.forEach(r => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((a, [, n]) => a + n, 0);
    if (!total) { box.append(h('p', { class: 'muted' }, 'No language data yet.')); return; }
    box.append(
      h('div', { class: 'lang-bar', role: 'img', 'aria-label': 'Language share by repository: ' +
        entries.map(([l, n]) => `${l} ${Math.round(n / total * 100)}%`).join(', ') },
        entries.map(([l, n]) => h('div', { style: `width:${n / total * 100}%;background:${colorFor(l)}`, title: l }))),
      h('ul', { class: 'lang-legend' }, entries.map(([l, n]) =>
        h('li', {}, h('span', {}, h('i', { class: 'dot', style: `background:${colorFor(l)}` }), l),
          h('span', { class: 'muted' }, `${Math.round(n / total * 100)}%`)))),
      h('p', { class: 'muted small', style: 'margin:.9rem 0 0' }, 'Share of repositories by primary language.'));
  }

  function describeEvent(e) {
    const repo = (e.repo && e.repo.name || '').split('/').pop();
    const p = e.payload || {};
    switch (e.type) {
      case 'PushEvent': {
        const n = p.size ?? (p.commits && p.commits.length);
        const last = p.commits && p.commits[p.commits.length - 1];
        return { icon: '⬆️', text: `Pushed ${n ? n + ' commit' + (n > 1 ? 's' : '') : 'changes'} to ${repo}`,
          detail: last && last.message ? last.message.split('\n')[0] : '' };
      }
      case 'CreateEvent': return { icon: '✨', text: `Created ${p.ref_type}${p.ref ? ' ' + p.ref : ''} in ${repo}` };
      case 'PullRequestEvent': return { icon: '🔀', text: `${cap(p.action)} a pull request in ${repo}` };
      case 'IssuesEvent': return { icon: '🐛', text: `${cap(p.action)} an issue in ${repo}` };
      case 'ForkEvent': return { icon: '🍴', text: `Forked ${repo}` };
      case 'WatchEvent': return { icon: '⭐', text: `Starred ${repo}` };
      default: return null;
    }
  }

  function renderActivity(events) {
    const box = clear($('#activity'));
    if (!events || !events.length) {
      box.append(h('p', { class: 'muted' }, 'No recent public activity.')); return;
    }
    const pushes = events.filter(e => e.type === 'PushEvent');
    const commits = pushes.reduce((a, e) => a + ((e.payload && (e.payload.size ?? (e.payload.commits || []).length)) || 0), 0);
    const repos = new Set(events.map(e => e.repo && e.repo.name)).size;
    box.append(h('p', { class: 'summary' },
      `Across my last ${events.length} public events: ${pushes.length} pushes` +
      (commits ? ` (${commits} commits)` : '') + ` in ${repos} ${repos === 1 ? 'repository' : 'repositories'}.`));
    const items = events.map(e => ({ e, d: describeEvent(e) })).filter(x => x.d).slice(0, 6);
    box.append(h('ul', { class: 'feed' }, items.map(({ e, d }) =>
      h('li', {}, h('span', { 'aria-hidden': 'true' }, d.icon),
        h('div', {}, d.text, d.detail && h('small', {}, d.detail), h('small', {}, timeAgo(e.created_at)))))));
  }

  function renderContribution() {
    if (!G.showContributionGraph) return;
    const card = $('#contrib-card');
    const img = h('img', {
      src: `https://ghchart.rshah.org/${G.graphColor}/${encodeURIComponent(C.githubUsername)}`,
      alt: `${C.githubUsername}'s GitHub contribution graph for the past year`, loading: 'lazy'
    });
    img.addEventListener('error', () => { card.hidden = true; });
    img.addEventListener('load', () => { card.hidden = false; });
    clear($('#contrib')).append(img);
  }

  /* ---------- contact form (mailto) ---------- */
  function initForm() {
    $('#contact-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const subject = `Portfolio message from ${f.get('name')}`;
      const body = `${f.get('message')}\n\n— ${f.get('name')} (${f.get('email')})`;
      window.location.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* ---------- go ---------- */
  initTheme();
  initNav();
  renderStatic();
  initForm();
  observeReveals();
  loadLinkedIn();
  loadGitHub();
})();
