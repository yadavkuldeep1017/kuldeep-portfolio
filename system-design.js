/* Public learning notebook: fictional architectures, no backend or external runtime. */
(() => {
  'use strict';
  const E = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const link = id => `system-design-topic.html?id=${encodeURIComponent(id)}`;
  const entries = () => window.SYSTEM_DESIGN_DATA.entries;
  const progressKey = 'kuldeep-system-studied-v1';
  const completed = () => { try { return new Set(JSON.parse(localStorage.getItem(progressKey) || '[]')); } catch { return new Set(); } };
  const bullets = values => `<ul>${values.map(x => `<li>${E(x)}</li>`).join('')}</ul>`;
  const cards = values => `<div class="system-cards">${values.map(x => `<article><h3>${E(x.title)}</h3><p>${E(x.detail)}</p></article>`).join('')}</div>`;
  const steps = values => `<ol class="system-steps">${values.map(x => `<li><h3>${E(x.title || x)}</h3>${x.detail ? `<p>${E(x.detail)}</p>` : ''}</li>`).join('')}</ol>`;
  function section(id, title, content, number) { return `<section class="system-section" id="${id}"><div class="eyebrow">${String(number).padStart(2, '0')} / STUDY NOTES</div><h2>${E(title)}</h2>${content}</section>`; }
  const dependencies = ids => ids.length ? `<div class="system-context"><h3>Build on these foundations</h3><div class="system-related">${ids.map(id => `<a href="${link(id)}">${E(entries().find(x => x.id === id).title)} ↗</a>`).join('')}</div></div>` : '';
  const references = item => `<ul class="system-references">${item.references.map(r => `<li><a href="${E(r.url)}" target="_blank" rel="noopener noreferrer">${E(r.title)} ↗</a></li>`).join('')}</ul>`;
  const practice = item => item.selfCheck.map(x => `<details class="system-question"><summary>${E(x.question)}</summary><p>${E(x.answer)}</p></details>`).join('');
  function wrap(value, max = 25) {
    const lines = []; let line = '';
    String(value).split(/\s+/).forEach(word => { if (line && line.length + word.length + 1 > max) { lines.push(line); line = word; } else line += (line ? ' ' : '') + word; });
    if (line) lines.push(line); return lines;
  }
  function flowSVG(id, title, values) {
    const height = values.length * 150 + 20;
    const boxes = values.map((step, i) => {
      const y = i * 150 + 20, lines = wrap(step.title || step, 32);
      const label = lines.map((line, j) => `<tspan x="240" dy="${j ? 20 : 0}">${E(line)}</tspan>`).join('');
      return `<text x="20" y="${y + 49}" fill="#8bd6b3" font-size="13">${String(i + 1).padStart(2, '0')}</text><rect x="65" y="${y}" width="350" height="100" rx="13" fill="#1c3038" stroke="#527a68"/><text x="240" y="${y + 55 - (lines.length - 1) * 10}" text-anchor="middle" font-size="16" fill="#e6f2eb">${label}</text>${i < values.length - 1 ? `<path d="M240 ${y + 100}V${y + 143}" fill="none" stroke="#8bd6b3" stroke-width="2" marker-end="url(#${id}-arrow)"/>` : ''}`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 ${height}" role="img" aria-labelledby="${id}-title ${id}-desc" class="system-flow-svg"><title id="${id}-title">${E(title)}</title><desc id="${id}-desc">${E(values.map((x, i) => `${i + 1}. ${x.title || x}`).join('; '))}</desc><defs><marker id="${id}-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#8bd6b3"/></marker></defs><rect width="460" height="${height}" rx="16" fill="#101d28"/><g font-family="Segoe UI,Arial,sans-serif">${boxes}</g></svg>`;
  }
  function figure(id, title, svg, caption, architecture = false) {
    return `<figure class="system-figure" data-diagram-name="${E(id)}"><div class="system-figure-heading"><h3>${E(title)}</h3><button type="button" class="system-download" aria-label="Download ${E(title)} as an SVG image">Save image (SVG) ↓</button></div>${architecture ? '<p class="system-diagram-hint">Scroll sideways inside the image on a small screen. Match the numbered arrows to the connection list below.</p>' : ''}<div class="system-diagram-viewport${architecture ? ' system-pan' : ''}" ${architecture ? 'tabindex="0" role="region" aria-label="Architecture diagram, scroll horizontally to explore"' : ''}>${svg}</div><figcaption>${E(caption)}</figcaption></figure>`;
  }
  function graph(item) {
    const d = item.diagram, name = id => d.nodes.find(x => x.id === id).label;
    return figure(item.id + '-architecture', d.title, d.svg, d.caption, true) + `<details class="system-connections" open><summary>Read the ${d.edges.length} numbered connections</summary><ol>${d.edges.map(e => `<li><strong>${E(name(e.from))} → ${E(name(e.to))}</strong><span>${E(e.label)}</span></li>`).join('')}</ol></details>`;
  }
  function comparison(item) {
    return `<div class="system-table-scroll" role="region" aria-label="Approach comparison" tabindex="0"><table class="system-table"><caption>${E(item.title)} compared with ${E(item.comparison.alternative)}</caption><thead><tr><th scope="col">Question</th><th scope="col">${E(item.title)}</th><th scope="col">${E(item.comparison.alternative)}</th></tr></thead><tbody>${item.comparison.rows.map(r => `<tr><th scope="row">${E(r.aspect)}</th><td>${E(r.thisTopic)}</td><td>${E(r.alternative)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function foundation(item) {
    const parts = [];
    parts.push(['definition', 'Definition and core ideas', `<p class="system-definition">${E(item.definition)}</p><p>${E(item.whyItMatters)}</p><dl class="system-terms">${item.concepts.map(x => `<div><dt>${E(x.term)}</dt><dd>${E(x.detail)}</dd></div>`).join('')}</dl>${dependencies(item.prerequisites)} `]);
    parts.push(['uses', 'When to use it', cards(item.useCases)]);
    parts.push(['mechanics', 'How it works, step by step', figure(item.id + '-mechanics', 'Reason through ' + item.title, flowSVG(item.id + '-mechanics', 'Reason through ' + item.title, item.mechanics), 'Follow the sequence, then read the details below. These steps explain this concept; they do not describe every possible implementation.') + steps(item.mechanics)]);
    parts.push(['architecture', 'See the model and its connections', graph(item)]);
    parts.push(['tradeoffs', 'Pros, cons, and comparison', `<div class="system-two"><div class="system-panel"><h3>Advantages</h3>${bullets(item.pros)}</div><div class="system-panel"><h3>Costs and limits</h3>${bullets(item.cons)}</div></div>${comparison(item)}`]);
    parts.push(['example', item.example.title, `<p>${E(item.example.scenario)}</p>${steps(item.example.steps)}<div class="system-context"><h3>What the example shows</h3><p>${E(item.example.result)}</p></div>`]);
    parts.push(['mistakes', 'Common mistakes and better choices', item.pitfalls.map(x => `<article class="system-decision"><h3>${E(x.mistake)}</h3><p><strong>Better approach:</strong> ${E(x.better)}</p></article>`).join('')]);
    parts.push(['practice', 'Check your understanding', practice(item)]);
    const related = entries().filter(x => x.kind === 'case-study' && x.requirements.includes(item.id));
    parts.push(['references', 'Apply it and keep learning', (related.length ? `<h3 class="system-subheading">Worked designs using this idea</h3><div class="system-related">${related.map(x => `<a href="${link(x.id)}">${E(x.title)} ↗</a>`).join('')}</div>` : '') + references(item)]);
    return parts;
  }
  function design(item) {
    return [
      ['scope', 'Problem and scope', `<p class="system-definition">${E(item.definition)}</p><div class="system-two"><div class="system-panel"><h3>Included</h3>${bullets(item.scope.includes)}</div><div class="system-panel"><h3>Outside this example</h3>${bullets(item.scope.excludes)}</div></div>${dependencies(item.requirements)}`],
      ['functional', 'Functional requirements: what it must do', '<p>Describe the actions a user or another service needs from the system.</p>' + cards(item.functional)],
      ['non-functional', 'Non-functional requirements: how well it must work', '<p class="system-callout">The numbers below are hypothetical design targets for this exercise. They are not measured results or promises about a real service.</p>' + cards(item.nonFunctional)],
      ['capacity', 'Capacity assumptions and calculations', '<p>Estimate the load before choosing components. Averages, peaks, stored data, and replicated data are different quantities.</p>' + bullets(item.capacity.assumptions) + `<div class="system-calculations">${item.capacity.calculations.map(x => `<article><h3>${E(x.label)}</h3><code>${E(x.formula)}</code><strong>${E(x.result)}</strong><p>${E(x.note)}</p></article>`).join('')}</div>`],
      ['architecture', 'High-level architecture and component roles', graph(item) + `<dl class="system-terms">${item.architecture.map(x => `<div><dt>${E(x.component)}</dt><dd>${E(x.role)}</dd></div>`).join('')}</dl>`],
      ['data-api', 'Data model and API contracts', `<p>Illustrative contracts show responsibilities and boundaries. Field lists omit implementation detail that depends on the chosen platform.</p><div class="system-models">${item.dataModel.map(x => `<article><h3>${E(x.entity)}</h3><p class="system-fields">${x.fields.map(f => `<code>${E(f)}</code>`).join(' ')}</p><p>${E(x.notes)}</p></article>`).join('')}</div><div class="system-table-scroll" role="region" aria-label="API contracts" tabindex="0"><table class="system-table"><caption>Example API contracts</caption><thead><tr><th scope="col">Method</th><th scope="col">Path</th><th scope="col">Purpose</th></tr></thead><tbody>${item.apis.map(x => `<tr><th scope="row">${E(x.method)}</th><td><code>${E(x.path)}</code></td><td>${E(x.purpose)}</td></tr>`).join('')}</tbody></table></div>`],
      ['write-flow', 'Write or command flow', figure(item.id + '-write', 'Write flow: ' + item.title, flowSVG(item.id + '-write', 'Write flow: ' + item.title, item.writeFlow), 'Ordered command or ingestion steps for this proposed design.') + steps(item.writeFlow)],
      ['read-flow', 'Read or delivery flow', figure(item.id + '-read', 'Read flow: ' + item.title, flowSVG(item.id + '-read', 'Read flow: ' + item.title, item.readFlow), 'Ordered query or delivery steps for this proposed design.') + steps(item.readFlow)],
      ['decisions', 'Design choices and alternatives', item.decisions.map(x => `<article class="system-decision"><h3>${E(x.decision)}</h3><p><strong>Reason:</strong> ${E(x.reason)}</p><p><strong>Alternative:</strong> ${E(x.alternative)}</p><p><strong>Trade-off:</strong> ${E(x.tradeoff)}</p></article>`).join('')],
      ['failures-security', 'Failure handling and security', `<h3 class="system-subheading">When things go wrong</h3>${item.failures.map(x => `<article class="system-decision"><h3>${E(x.failure)}</h3><p>${E(x.response)}</p></article>`).join('')}<h3 class="system-subheading">Protect the boundaries</h3>${bullets(item.security)}`],
      ['operations', 'Scale, observe, and evolve', `<h3 class="system-subheading">Scaling plan</h3>${bullets(item.scaling)}<h3 class="system-subheading">What to monitor</h3>${bullets(item.observability)}<p class="system-callout">Begin with the smallest design that meets the requirements. Add a component only when its benefit justifies its cost and failure modes.</p>`],
      ['practice', 'Review questions and primary references', practice(item) + references(item)]
    ];
  }
  function renderTopic() {
    const id = new URLSearchParams(location.search).get('id'), item = entries().find(x => x.id === id);
    if (!item) return '<div class="container page-content"><h1>Topic not found</h1><p>Choose a topic from the system design library.</p><a class="button" href="system-design.html">Open system design</a></div>';
    document.title = item.title + ' | System Design | Kuldeep Yadav';
    const isFoundation = item.kind === 'foundation', parts = isFoundation ? foundation(item) : design(item), done = completed().has(id);
    const siblings = entries().filter(x => x.kind === item.kind), index = siblings.findIndex(x => x.id === id);
    return `<section class="page-intro system-intro"><div class="container"><div class="eyebrow">System design / ${isFoundation ? 'Foundation' : 'Worked design'}</div><h1>${E(item.title)}</h1><p>${E(item.summary)}</p><div class="intro-meta"><span>${E(item.level)}</span><span>About ${item.readMinutes} min + practice</span><span>Fictional learning material</span></div><div class="buttons"><a class="button" href="#${parts[0][0]}">Start studying ↓</a><button type="button" class="button secondary" id="system-complete" data-system-id="${E(id)}" aria-pressed="${done}">${done ? 'Studied ✓' : 'Mark studied'}</button></div><p id="system-progress-status" class="system-small" role="status">Progress stays in this browser.</p></div></section><div class="container page-content"><div class="system-breadcrumb"><a href="system-design.html">System Design</a><span>/</span><span>${E(item.title)}</span></div><div class="system-layout"><aside class="system-nav"><nav aria-label="Lesson sections"><div class="eyebrow">In this lesson</div>${parts.map(([anchor, title]) => `<a href="#${anchor}">${E(title)}</a>`).join('')}</nav><button class="print-button" type="button">Print / save lesson</button><a href="system-design.html">All system design topics ↗</a></aside><div class="system-content">${parts.map(([anchor, title, html], i) => section(anchor, title, html, i + 1)).join('')}<nav class="system-next" aria-label="Continue learning">${index > 0 ? `<a href="${link(siblings[index - 1].id)}"><small>Previous ${isFoundation ? 'foundation' : 'design'}</small><strong>← ${E(siblings[index - 1].title)}</strong></a>` : '<span></span>'}${index < siblings.length - 1 ? `<a href="${link(siblings[index + 1].id)}"><small>Next ${isFoundation ? 'foundation' : 'design'}</small><strong>${E(siblings[index + 1].title)} →</strong></a>` : '<span></span>'}</nav></div></div></div>`;
  }
  function tile(item) {
    const order = entries().filter(x => x.kind === item.kind).findIndex(x => x.id === item.id) + 1;
    return `<a class="system-tile" href="${link(item.id)}" data-system-card="${E(item.id)}" data-system-kind="${item.kind}" data-system-category="${E(item.category)}" data-system-level="${item.level}"><div class="system-tile-meta"><span>${item.kind === 'foundation' ? 'FOUNDATION' : 'DESIGN'} ${String(order).padStart(2, '0')}</span><span>${E(item.level)}</span></div><h3>${E(item.title)}</h3><p>${E(item.summary)}</p><div class="system-tile-bottom"><span data-system-status>${completed().has(item.id) ? 'Studied ✓' : item.readMinutes + ' min + practice'}</span><strong>Open lesson ↗</strong></div></a>`;
  }
  function renderHub() {
    const all = entries(), foundations = all.filter(x => x.kind === 'foundation'), designs = all.filter(x => x.kind === 'case-study');
    const method = ['Define scope and requirements', 'Estimate traffic and storage', 'Model data and API contracts', 'Trace commands and queries', 'Test failures and trade-offs'].map(title => ({ title }));
    const categories = [...new Set(all.map(x => x.category))];
    return `<section class="page-intro system-intro"><div class="container"><div class="eyebrow">Learning library / System design</div><h1>Understand the parts.<br><em>Design the system.</em></h1><p>Start with foundations, then apply them to complete design exercises. Learn what to build, how data moves, which guarantees matter, and what changes when a component fails.</p><div class="intro-meta"><span>${foundations.length} foundations</span><span>${designs.length} worked designs</span><span>Architecture + read/write flows</span></div><div class="buttons"><a class="button" href="#foundations">Start with foundations ↓</a><a class="button secondary" href="#designs">Explore worked designs ↓</a></div><p class="system-small">These are fictional study designs covering common system families. Requirements and measured behavior decide the right architecture for a real product.</p></div></section><div class="container page-content"><div class="system-overview"><div><div class="eyebrow">A repeatable method</div><h2>Reason before adding boxes.</h2><p>Functional requirements describe what the system must do. Non-functional requirements describe qualities such as speed, availability, correctness, and cost. Agree on both before choosing a database or a message broker.</p><p>A diagram is a starting point. Follow its numbered connections, then challenge every storage choice, failure response, and scaling assumption.</p><a class="text-link" href="${link('design-process-requirements')}">Learn the design process ↗</a><div class="system-context"><h3>Your reading progress</h3><p id="system-hub-progress" role="status"></p><progress id="system-progress" max="${all.length}" value="0" aria-label="System design topics studied"></progress></div></div>${figure('system-method', 'From problem to defensible design', flowSVG('system-method', 'From problem to defensible design', method), 'Repeat this method for each design. Revisit earlier assumptions when the trade-offs do not meet the requirements.')}</div><div class="system-filters" aria-label="Filter system design lessons"><label>Search topics and designs<input id="system-search" class="field" type="search" placeholder="Try caching, CAP, chat, payment…"></label><label>Lesson type<select id="system-kind" class="field"><option value="all">All lessons</option><option value="foundation">Foundations</option><option value="case-study">Worked designs</option></select></label><label>Area<select id="system-category" class="field"><option value="all">All areas</option>${categories.map(x => `<option>${E(x)}</option>`).join('')}</select></label><label>Level<select id="system-level" class="field"><option value="all">All levels</option><option>Foundation</option><option>Intermediate</option><option>Advanced</option></select></label></div><p id="system-count" role="status" class="system-small"></p><p id="system-empty" class="empty" hidden>No lessons match. Clear the search or choose All lessons, All areas, and All levels.</p><section id="foundations" class="system-hub-group"><div class="eyebrow">01 / Foundations first</div><h2>The building blocks</h2><p>Work through these in order, or follow a prerequisite link to fill a gap. Definitions, use cases, mechanics, comparisons, examples, and mistakes come before complete systems.</p><div class="system-grid">${foundations.map(tile).join('')}</div></section><section id="designs" class="system-hub-group"><div class="eyebrow">02 / Put the parts together</div><h2>Worked system designs</h2><p>Every exercise includes scope, functional and non-functional requirements, capacity estimates, an architecture diagram, API and data models, write and read flows, alternatives, failure handling, security, and operations.</p><div class="system-grid">${designs.map(tile).join('')}</div></section><div class="system-context"><h2>Connect your learning</h2><div class="system-related"><a href="technologies.html">Technology study library ↗</a><a href="ai.html">AI learning path ↗</a><a href="obrh.html">OBRH engineering notebook ↗</a></div><p>The study designs explain general engineering ideas. My professional contributions are described in the Experience and Work sections.</p></div></div>`;
  }
  function bind() {
    function syncProgress() {
      const done = completed(), all = entries(), count = all.filter(x => done.has(x.id)).length;
      const text = document.querySelector('#system-hub-progress'), bar = document.querySelector('#system-progress');
      if (text) text.textContent = `${count} of ${all.length} lessons marked studied in this browser`;
      if (bar) bar.value = count;
      document.querySelectorAll('[data-system-card]').forEach(card => { const item = all.find(x => x.id === card.dataset.systemCard); card.querySelector('[data-system-status]').textContent = done.has(item.id) ? 'Studied ✓' : item.readMinutes + ' min + practice'; });
    }
    syncProgress(); window.addEventListener('pageshow', syncProgress); window.addEventListener('storage', syncProgress);
    const complete = document.querySelector('#system-complete');
    complete?.addEventListener('click', () => {
      const done = completed(), id = complete.dataset.systemId;
      if (done.has(id)) done.delete(id); else done.add(id);
      try { localStorage.setItem(progressKey, JSON.stringify([...done])); complete.setAttribute('aria-pressed', String(done.has(id))); complete.textContent = done.has(id) ? 'Studied ✓' : 'Mark studied'; document.querySelector('#system-progress-status').textContent = done.has(id) ? 'Marked studied. Saved in this browser.' : 'Study mark removed.'; }
      catch { document.querySelector('#system-progress-status').textContent = 'This browser could not save progress. Every lesson is still available.'; }
    });
    const search = document.querySelector('#system-search');
    if (search) {
      const kind = document.querySelector('#system-kind'), category = document.querySelector('#system-category'), level = document.querySelector('#system-level');
      const params = new URLSearchParams(location.search);
      if (['foundation', 'case-study'].includes(params.get('kind'))) kind.value = params.get('kind');
      function filter() {
        const q = search.value.trim().toLowerCase(); let count = 0;
        document.querySelectorAll('[data-system-card]').forEach(card => { const item = entries().find(x => x.id === card.dataset.systemCard); const match = (kind.value === 'all' || item.kind === kind.value) && (category.value === 'all' || category.value === item.category) && (level.value === 'all' || level.value === item.level) && item.searchText.includes(q); card.hidden = !match; if (match) count++; });
        document.querySelectorAll('.system-hub-group').forEach(group => { group.hidden = ![...group.querySelectorAll('[data-system-card]')].some(x => !x.hidden); });
        document.querySelector('#system-count').textContent = `${count} of ${entries().length} system design lessons`;
        document.querySelector('#system-empty').hidden = count !== 0;
      }
      [search, kind, category, level].forEach(input => input.addEventListener(input === search ? 'input' : 'change', filter)); filter();
    }
    document.querySelectorAll('.system-download').forEach(button => button.addEventListener('click', () => {
      const f = button.closest('figure'), svg = f.querySelector('svg').cloneNode(true);
      svg.removeAttribute('class'); svg.setAttribute('width', svg.viewBox.baseVal.width); svg.setAttribute('height', svg.viewBox.baseVal.height);
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
      const a = document.createElement('a'); a.href = url; a.download = f.dataset.diagramName + '.svg'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }));
    let beforePrint;
    const questions = [...document.querySelectorAll('.system-question')];
    window.addEventListener('beforeprint', () => { beforePrint = questions.map(x => x.open); questions.forEach(x => x.open = true); });
    window.addEventListener('afterprint', () => { if (beforePrint) questions.forEach((x, i) => x.open = beforePrint[i]); });
    if (location.hash) { try { const target = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' })); } catch { /* A malformed fragment must not stop the lesson. */ } }
  }
  window.SystemDesign = { renderHub, renderTopic, bind };
})();
