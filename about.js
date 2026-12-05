(function () {
  'use strict';

  const escape = value => String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const arrow = '<span aria-hidden="true">↗</span>';
  const projectHref = id => id === 'obrh-orchestration' ? 'obrh.html' : `project.html?id=${encodeURIComponent(id)}`;
  const technologyHref = id => `technology.html?id=${encodeURIComponent(id)}`;
  const sectionHeading = (id, title, copy) => `
    <div class="pa-section-heading">
      <div><h2 id="${id}">${title}</h2></div>
      ${copy ? `<p>${copy}</p>` : ''}
    </div>`;

  // These markers describe the evidence in the resume, not a proficiency score.
  const skillGroups = [
    { title: 'Backend engineering', copy: 'Service logic, web APIs, security, and persistence.', skills: [
      ['java', 'Java', true], ['spring', 'Spring', true], ['spring-boot', 'Spring Boot', true],
      ['microservices', 'Microservices', true], ['rest', 'REST APIs', true], ['soap', 'SOAP APIs', true],
      ['spring-security', 'Spring Security', false], ['hibernate', 'Hibernate', false]
    ] },
    { title: 'Integration & workflows', copy: 'Connecting services and coordinating their work.', skills: [
      ['apache-camel', 'Apache Camel', true], ['conductor', 'Conductor', true],
      ['spring-cloud-gateway', 'Spring Cloud Gateway', true], ['mcp', 'MCP', true],
      ['apache-kafka', 'Apache Kafka', false]
    ] },
    { title: 'Data & processing', copy: 'Database choices, query performance, and grouped processing.', skills: [
      ['mysql', 'MySQL', true], ['sql-server', 'SQL Server', true],
      ['performance-engineering', 'Caching & query optimization', true], ['batch-processing', 'Batch processing', true],
      ['oracle-database', 'Oracle Database', false], ['mongodb', 'MongoDB', false]
    ] },
    { title: 'Cloud & delivery', copy: 'Packaging, deployment, version control, and delivery practices.', skills: [
      ['docker', 'Docker', true], ['kubernetes', 'Kubernetes', true], ['olcne', 'OLCNE', true],
      ['ci-cd', 'CI/CD', true], ['git', 'Git', true], ['aws', 'AWS', false],
      ['jenkins', 'Jenkins', false], ['argo-cd', 'Argo CD', false], ['helm', 'Helm', false], ['linux', 'Linux', false]
    ] },
    { title: 'Observability & testing', copy: 'Understanding behavior through logs, signals, and API tests.', skills: [
      ['elk-stack', 'ELK Stack', true], ['prometheus', 'Prometheus', false], ['grafana', 'Grafana', false],
      ['opentelemetry', 'OpenTelemetry', false], ['postman', 'Postman', false], ['jmeter', 'JMeter', false]
    ] },
    { title: 'Languages & methods', copy: 'Supporting languages, application security, and problem solving.', skills: [
      ['javascript', 'JavaScript', true], ['csharp', 'C#', true], ['aspnet', 'ASP.NET', true],
      ['owasp', 'OWASP', true], ['dsa', 'Data structures & algorithms', true], ['agile', 'Agile practices', true],
      ['python', 'Python', false], ['shell-scripting', 'Shell scripting', false]
    ] }
  ];

  function render(profile, career, technologies) {
    profile = profile || {};
    career = career || {};
    const projects = Array.isArray(career.projects) ? career.projects : [];
    const projectIndex = new Map(projects.map(project => [project.id, project]));
    const technologyIndex = new Map((Array.isArray(technologies) ? technologies : []).map(topic => [topic.id, topic]));
    const hasTechnologyIndex = technologyIndex.size > 0;
    const groups = skillGroups.map(group => ({
      ...group, skills: group.skills.filter(skill => !hasTechnologyIndex || technologyIndex.has(skill[0]))
    })).filter(group => group.skills.length);
    const skillCount = groups.reduce((total, group) => total + group.skills.length, 0);
    const evidence = (id, label) => projectIndex.has(id)
      ? `<a class="pa-evidence" href="${projectHref(id)}">${escape(label)} ${arrow}</a>` : '';
    const noteLink = (id, label) => !hasTechnologyIndex || technologyIndex.has(id)
      ? `<a class="pa-evidence" href="${technologyHref(id)}">${escape(label)} ${arrow}</a>` : '';

    const strengths = [
      { title: 'Connecting backend services', text: 'My Java and Spring Boot work includes banking API orchestration, Camel routes, Conductor workflows, and gateway routing.', links: [['obrh-orchestration', 'Banking integration work']] },
      { title: 'Improving slow paths', text: 'Caching and query optimization are part of my backend work. ELK monitoring connects those services to production diagnosis.', links: [['api-performance', 'Performance work'], ['observability-delivery', 'Monitoring & delivery']] },
      { title: 'Connecting code and delivery', text: 'I have containerized applications with Docker, deployed on Kubernetes, and mentored junior engineers on Git, Agile practices, and CI/CD.', links: [['observability-delivery', 'Delivery contributions']] },
      { title: 'A foundation in application security', text: 'My cybersecurity internship included OWASP-based audits of enterprise applications, alongside the backend engineering work that followed.', links: [['application-security-audits', 'Security internship']] }
    ];
    const outcomes = ['service-migration', 'api-performance', 'observability-delivery']
      .map(id => projectIndex.get(id)).filter(Boolean);
    const growth = [
      { title: 'Making design tradeoffs explicit', context: 'The system design guide gives me a structured way to connect backend implementation with capacity, consistency, and failure decisions.', action: 'Design a fictional booking service. Estimate peak traffic and storage, compare two designs, then test a cache outage or slow dependency.', href: 'system-design.html', label: 'System design practice' },
      { title: 'AI systems beyond a proof of concept', context: 'My documented MCP work is a proof of concept. Retrieval quality, tool permissions, and evaluation are useful next areas for deeper practice.', action: 'Build a small learning assistant with a fixed tool allowlist. Evaluate it on 20 test questions and record errors, source quality, and operating cost.', topic: 'llm-evaluation', label: 'AI evaluation notes' },
      { title: 'Reproducible performance evidence', context: 'My resume reports API and debugging improvements. A public practice benchmark can show the workload, method, and limits behind a result.', action: 'Benchmark a fictional API at three load levels. Record p50, p95, and p99 response times, errors, and the bottleneck at each level.', topic: 'jmeter', label: 'Load-testing notes' }
    ];
    const roles = Array.isArray(career.roles) ? career.roles.slice().reverse() : [];
    const education = Array.isArray(career.education) ? career.education : [];
    const achievements = Array.isArray(career.achievements) ? career.achievements : [];
    const courses = Array.isArray(career.certifications) ? career.certifications : [];

    return `<div class="pa-about">
      <section class="pa-intro" aria-labelledby="pa-title">
        <div class="container pa-intro-grid">
          <div>
            <div class="eyebrow">About · ${escape(profile.name || 'Kuldeep Yadav')}</div>
            <h1 id="pa-title">My work. My strengths.<br><em>My next steps.</em></h1>
            <p class="pa-lead">${escape(profile.summary)}</p>
            <p class="pa-intro-detail">My background also includes application security, tournament scheduling, and a railway reservation project.</p>
            <div class="buttons"><a class="button" href="experience.html">Explore my experience ${arrow}</a><a class="button secondary" href="resume.html">Read my resume ${arrow}</a></div>
            <nav class="pa-jump-links" aria-label="On this page"><a href="#pa-strengths">Strengths</a><a href="#pa-skills">Skills</a><a href="#pa-growth">Areas I’m developing</a><a href="#pa-education">Education</a><a href="#pa-awards">Awards</a></nav>
          </div>
          <aside class="pa-profile" aria-label="Profile at a glance">
            <div class="pa-profile-person"><img src="assets/kuldeep-yadav.jpg" width="248" height="320" alt="Kuldeep Yadav" loading="lazy"><div><span class="pa-kicker">Based in</span><p>${escape(profile.location)}</p><span class="pa-profile-focus">Java backend<br>Banking integration</span></div></div>
            <dl><div><dt>Current role</dt><dd>${escape(profile.currentRole)}</dd></div><div><dt>Organization</dt><dd>${escape(profile.company)}</dd></div><div><dt>Resume headline</dt><dd>${escape(profile.headline)}</dd></div></dl>
            <a class="pa-evidence" href="contact.html">Career links & contact ${arrow}</a>
          </aside>
        </div>
      </section>

      <div class="container pa-content">
        <section class="pa-section" aria-labelledby="pa-strengths">
          ${sectionHeading('pa-strengths', 'Strengths, with the work behind them', 'Each strength connects to an experience or project described in my resume.')}
          <div class="pa-strength-grid">${strengths.map(strength => `<article class="pa-strength-card"><h3>${escape(strength.title)}</h3><p>${escape(strength.text)}</p><div class="pa-evidence-links">${strength.links.map(link => evidence(link[0], link[1])).join('')}</div></article>`).join('')}</div>
        </section>

        ${outcomes.length ? `<section class="pa-section pa-outcomes" aria-labelledby="pa-outcomes-title">
          ${sectionHeading('pa-outcomes-title', 'Outcomes in context', 'These figures are reported in my resume and cover contributions across my Oracle tenure.')}
          <div class="pa-outcome-grid">${outcomes.map(project => `<article class="pa-outcome-card"><span class="pa-kicker">Oracle · resume-reported</span><strong class="pa-outcome-value">${escape(project.metric)}</strong><h3>${escape(project.metricLabel)}</h3><p>${escape(project.summary)}</p>${evidence(project.id, 'Read the case study')}</article>`).join('')}</div>
        </section>` : ''}

        ${roles.length ? `<section class="pa-section" aria-labelledby="pa-career-title">
          ${sectionHeading('pa-career-title', 'How my background connects', 'Application security foundations, followed by Java backend and banking integration work.')}
          <figure class="pa-career-map"><ol>${roles.map((role, index) => `<li><span class="pa-map-node" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><span class="pa-map-date">${escape(role.dates)}</span><h3>${escape(role.title)}</h3><p>${escape(role.company)}</p><a class="pa-evidence" href="experience.html#${encodeURIComponent(role.id)}">Role details ${arrow}</a></li>`).join('')}</ol><figcaption>Role progression is shown chronologically. The Oracle outcomes above span both Oracle roles.</figcaption></figure>
        </section>` : ''}

        <section class="pa-section" aria-labelledby="pa-skills">
          ${sectionHeading('pa-skills', 'A toolkit mapped to evidence', `${skillCount} technologies and methods from my resume, grouped by purpose. Open a link for concepts, examples, and experience context.`)}
          <div class="pa-skill-legend"><span><i class="pa-skill-mark pa-skill-mark--used" aria-hidden="true"></i>Documented in work, projects, or achievements</span><span><i class="pa-skill-mark" aria-hidden="true"></i>Listed in resume skills</span></div>
          <div class="pa-skill-grid">${groups.map(group => `<article class="pa-skill-group"><h3>${escape(group.title)}</h3><p>${escape(group.copy)}</p><ul>${group.skills.map(([id, label, used]) => `<li><a href="${technologyHref(id)}"><i class="pa-skill-mark ${used ? 'pa-skill-mark--used' : ''}" aria-hidden="true"></i>${escape(label)}<span class="pa-sr-only"> — ${used ? 'documented use' : 'resume-listed skill'}</span></a></li>`).join('')}</ul></article>`).join('')}</div>
          <p class="pa-caption">The markers describe the available experience evidence. Each technology note explains its specific context.</p>
        </section>

        <section class="pa-section pa-growth-section" aria-labelledby="pa-growth">
          ${sectionHeading('pa-growth', 'Areas I’m developing', 'Learning priorities, each with a concrete practice plan.')}
          <div class="pa-growth-grid">${growth.map(area => `<article class="pa-growth-card"><span class="pa-kicker">Practice priority</span><h3>${escape(area.title)}</h3><p>${escape(area.context)}</p><div class="pa-practice"><span>Planned practice</span><p>${escape(area.action)}</p></div>${area.href ? `<a class="pa-evidence" href="${area.href}">${escape(area.label)} ${arrow}</a>` : noteLink(area.topic, area.label)}</article>`).join('')}</div>
        </section>

        ${education.length ? `<section class="pa-section" aria-labelledby="pa-education">
          ${sectionHeading('pa-education', 'Education', '')}
          <div class="pa-education-list">${education.map(item => `<article class="pa-education-card"><div class="pa-education-date">${escape(item.dates)}</div><div><h3>${escape(item.degree)}</h3><p class="pa-institution">${escape(item.institution)}</p><p>${escape(item.detail || [item.score, ...(item.details || [])].filter(Boolean).join(' · '))}</p></div></article>`).join('')}</div>
        </section>` : ''}

        ${achievements.length ? `<section class="pa-section" aria-labelledby="pa-awards">
          ${sectionHeading('pa-awards', 'Awards & problem-solving milestones', 'Recognition and results recorded in my resume.')}
          <div class="pa-achievement-grid">${achievements.map(item => `<article class="pa-achievement-card"><h3>${escape(item.title)}</h3><p>${escape(item.detail)}</p></article>`).join('')}</div>
        </section>` : ''}

        ${courses.length ? `<section class="pa-section pa-last-section" aria-labelledby="pa-courses">
          ${sectionHeading('pa-courses', 'Courses & continued learning', 'Learning credentials listed in my resume.')}
          <div class="pa-course-grid">${courses.map(item => `<article class="pa-course-card"><span class="pa-kicker">${escape(item.kind || 'Course / training')}</span><h3>${escape(item.title)}</h3><p>${escape(item.detail)}</p></article>`).join('')}</div>
        </section>` : ''}
      </div>
    </div>`;
  }

  window.PortfolioAbout = { render };
}());
