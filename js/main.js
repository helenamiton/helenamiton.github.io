(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Tiny markdown: **bold**, *italic*, [text](url)
  const md = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/\[([^\[\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  const getJSON = u => fetch(u).then(r => r.json());
  $('#year').textContent = new Date().getFullYear();

  getJSON('data/publications.json').then(cats => {
    const filters = $('#filters'), box = $('#pubs');
    let current = 'All';
    const render = () => {
      box.innerHTML = cats.filter(c => current === 'All' || c.category === current).map(c =>
        `<h3>${esc(c.category)}</h3><ol>` + c.items.map(p =>
          `<li>${md(p.ref)} ${(p.links || []).map(l => `<a href="${esc(l.url)}">[${esc(l.label)}]</a>`).join(' ')}</li>`).join('') + '</ol>').join('');
    };
    filters.innerHTML = ['All', ...cats.map(c => c.category)]
      .map(t => `<button type="button" aria-pressed="${t === 'All'}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
    filters.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      current = b.dataset.t;
      filters.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      render();
    });
    render();
  }).catch(() => { $('#pubs').textContent = 'Could not load publications.'; });

  // Intro sentences open a list of suggested readings. Citations and links come from publications.json.
  Promise.all([getJSON('data/readings.json'), getJSON('data/publications.json')]).then(([lists, cats]) => {
    const pubs = cats.flatMap(c => c.items), panel = $('#readings');
    const spans = [...document.querySelectorAll('.reading')];
    let open = null;
    const show = key => {
      open = key === open ? null : key;
      spans.forEach(s => s.setAttribute('aria-expanded', s.dataset.r === open));
      panel.hidden = !open;
      if (!open) return;
      panel.innerHTML = '<h3>Suggested readings</h3><ul>' + lists[open].map(r => {
        const p = pubs.find(x => x.ref.replace(/\*/g, '').toLowerCase().includes(r.match.toLowerCase()));
        if (!p) return '';
        const links = (p.links || []).map(l => `<a href="${esc(l.url)}">[${esc(l.label)}]</a>`).join(' ');
        return `<li>${md(p.ref)} ${links}</li>`;
      }).join('') + '</ul>';
    };
    spans.forEach(s => {
      s.addEventListener('click', () => show(s.dataset.r));
      s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(s.dataset.r); } });
    });
  }).catch(() => { const h = $('.hint'); if (h) h.hidden = true; });

  // Filter tabs for static sections: any [data-tabs] container with .group children
  document.querySelectorAll('[data-tabs]').forEach(box => {
    const groups = [...box.querySelectorAll(':scope > .group')];
    const bar = document.createElement('p');
    bar.className = 'filters'; bar.setAttribute('role', 'group');
    bar.innerHTML = ['All', ...groups.map(g => g.dataset.group)]
      .map(t => `<button type="button" aria-pressed="${t === 'All'}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
    box.prepend(bar);
    const show = t => {
      groups.forEach(g => { g.hidden = !(t === 'All' || g.dataset.group === t); g.classList.remove('first'); });
      const first = groups.find(g => !g.hidden); if (first) first.classList.add('first');
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
    };
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.t); });
    show('All');
  });

  getJSON('data/news.json').then(years => {
    $('#news-list').innerHTML = years.map(y => (years.length > 1 ? `<h3 class="year">${y.year}</h3>` : '') + '<ul>' +
      y.items.map(t => `<li>${md(t)}</li>`).join('') + '</ul>').join('');
  }).catch(() => {});

  /* ---------- paper plane: glides down the right-hand gutter, lands flat ---------- */
  const sky = $('#sky'), plane = $('#plane'), trail = $('#trail'), tpath = $('#trail-path'), ground = $('#ground');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PW = 46, PH = 42, AMP = 22, PERIOD = 620, LAND = 340;
  let H = 0, cx = 0, yStart = 12, yEnd = 0, ts = 0, on = false;
  const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const pathX = y => {
    const w = smooth((y - (yEnd - LAND)) / LAND);              // 0 in flight → 1 at touchdown
    return cx + AMP * (1 - w) * Math.sin((y - yStart) / PERIOD * 2 * Math.PI);
  };

  function layout() {
    on = !still && matchMedia('(min-width: 1100px)').matches;
    if (!on) return;
    H = document.documentElement.scrollHeight;
    const page = $('.page').getBoundingClientRect();
    cx = page.right - 52;                                        // centre of the gutter
    yEnd = H - PH - 30;                                          // where the plane comes to rest
    sky.style.height = H + 'px';
    trail.setAttribute('width', 140); trail.setAttribute('height', H);
    trail.style.left = (cx - 70) + 'px';
    let d = '';
    for (let y = yStart + PH / 2; y <= yEnd + PH / 2; y += 6) d += (d ? 'L' : 'M') + (pathX(y - PH / 2) - cx + 70).toFixed(1) + ' ' + y.toFixed(1);
    tpath.setAttribute('d', d);
    ground.setAttribute('x1', 70 - 36); ground.setAttribute('x2', 70 + 36);
    ground.setAttribute('y1', yEnd + PH + 1); ground.setAttribute('y2', yEnd + PH + 1);
  }

  function frame() {
    if (on) {
      const max = Math.max(1, H - innerHeight);
      const t = Math.min(1, Math.max(0, scrollY / max));
      ts += (t - ts) * 0.12;                                     // eased, so it floats rather than snaps
      const y = yStart + ts * (yEnd - yStart);
      const w = smooth((y - (yEnd - LAND)) / LAND);
      const phase = (y - yStart) / PERIOD * 2 * Math.PI;
      const turn = Math.max(-1, Math.min(1, Math.cos(phase) * 2.2));   // squashes through 0 = a smooth turn, not a snap
      const dir = turn + (1 - turn) * w;                         // always faces right when landing
      const tilt = (14 + 34 * Math.abs(Math.cos(phase))) * (1 - w);   // 0° at touchdown = flat
      plane.style.transform = `translate(${pathX(y) - PW / 2}px, ${y}px) scaleX(${dir}) rotate(${tilt}deg)`;
      // trail appears only behind the plane
      trail.style.clipPath = `inset(0 0 ${Math.max(0, H - y - PH / 2)}px 0)`;
      ground.style.opacity = ts > 0.985 ? 1 : 0;
    }
    requestAnimationFrame(frame);
  }

  layout();
  addEventListener('resize', layout);
  new ResizeObserver(layout).observe(document.body);            // publications load/filter change the height
  requestAnimationFrame(frame);

})();
