(() => {
  'use strict';

  const publishedSlugs = new Set(['arrays']);
  const publishedLessons = new Map(window.articles
    .filter((lesson) => publishedSlugs.has(lesson.slug))
    .map((lesson) => [lesson.slug, lesson]));

  const courses = [
    {
      slug: 'dsa',
      title: 'DSA',
      cover: 'uc-course-arrays.webp',
      description: 'Start with static arrays, then explore runtime, lookups, and linear data structures as lessons arrive.',
      outcomes: [
        'Read, write, and shift values in a fixed-size array.',
        'Recognize when a hash map can replace a repeated scan.',
        'Use a stack to resolve work in reverse order.',
      ],
      modules: [
        { title: 'Foundations', lessons: [
          { slug: 'arrays', title: 'Static Arrays' },
          { slug: 'big-o', title: 'Big-O from the work you do' },
        ] },
        { title: 'Lookup and traversal', lessons: [
          { slug: 'hash-maps', title: 'Hash maps and frequency counts' },
          { slug: 'two-pointers', title: 'Two pointers on sorted arrays' },
        ] },
        { title: 'Linear structures', lessons: [
          { slug: 'stacks', title: 'Stacks and unfinished work' },
          { slug: 'queues', title: 'Queues and first-in, first-out order' },
        ] },
      ],
    },
    {
      slug: 'leetcode',
      title: 'LeetCode',
      cover: 'uc-course-detective.webp',
      description: 'Practice common problem-solving patterns, from the first dry run to a JavaScript implementation.',
      outcomes: [
        'Find a pair in one pass by tracking complements.',
        'Track a running minimum while scanning prices.',
        'Use a stack to match nested brackets in order.',
      ],
      modules: [
        { title: 'Arrays and hashing', lessons: [
          { slug: 'two-sum', title: 'Two Sum' },
          { slug: 'best-time-to-buy-and-sell-stock', title: 'Best Time to Buy and Sell Stock' },
          { slug: '3sum', title: '3Sum' },
        ] },
        { title: 'Stacks', lessons: [
          { slug: 'valid-parentheses', title: 'Valid Parentheses' },
          { slug: 'min-stack', title: 'Min Stack' },
        ] },
        { title: 'Search', lessons: [
          { slug: 'binary-search', title: 'Binary Search' },
        ] },
      ],
    },
    {
      slug: 'interviews',
      title: 'Interviews',
      cover: 'uc-buddy-eureka.webp',
      description: 'Practice explaining decisions, reviewing your problem-solving, and running a mock technical interview.',
      outcomes: [
        'Communicate constraints, tradeoffs, and a dry run.',
        'Use a focused review to guide your next practice session.',
        'Run a mock interview with a timed prompt and a debrief.',
      ],
      modules: [
        { title: 'Before writing code', lessons: [
          { slug: 'clarify-the-problem', title: 'Clarify the problem before coding' },
          { slug: 'think-out-loud', title: 'How to think out loud' },
        ] },
        { title: 'During the interview', lessons: [
          { slug: 'communicating-tradeoffs', title: 'Explain an algorithm’s tradeoffs' },
          { slug: 'debugging-and-testing', title: 'Test and debug your solution aloud' },
        ] },
        { title: 'Practice and review', lessons: [
          { slug: 'practice-with-intent', title: 'Practice one interview skill at a time' },
          { slug: 'mock-interview', title: 'Run a mock coding interview' },
        ] },
      ],
    },
  ];

  const syllabus = new Map(courses.map((course) => [course.slug, course.modules.flatMap((module) => module.lessons)]));
  const syllabusSlugs = new Set([...syllabus.values()].flat().map((lesson) => lesson.slug));
  const progressKey = 'unemployed-code.progress.v1';
  let progress = loadProgress();

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey));
      const completed = Array.isArray(saved?.completed) ? saved.completed.filter((slug) => syllabusSlugs.has(slug)) : [];
      const last = Object.fromEntries(courses.map((course) => {
        const lastLesson = syllabus.get(course.slug).find((lesson) => lesson.slug === saved?.last?.[course.slug]);
        return [course.slug, lastLesson?.slug];
      }));
      return { completed: new Set(completed), last };
    } catch {
      return { completed: new Set(), last: {} };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(progressKey, JSON.stringify({ completed: [...progress.completed], last: progress.last }));
    } catch {
      // The current lesson remains usable when local storage is unavailable.
    }
  }

  function completedCount(sequence) {
    return sequence.filter((lesson) => progress.completed.has(lesson.slug)).length;
  }

  function resumeLesson(course, sequence) {
    return sequence.find((lesson) => lesson.slug === progress.last[course.slug] && !progress.completed.has(lesson.slug))
      || sequence.find((lesson) => !progress.completed.has(lesson.slug))
      || sequence[0];
  }

  function progressMeter(sequence) {
    const group = element('div', 'course-progress');
    const label = element('strong');
    const bar = element('progress');
    bar.max = sequence.length;
    bar.setAttribute('aria-label', 'Course completion');
    function refresh() {
      const count = completedCount(sequence);
      label.textContent = `${count} of ${sequence.length} complete`;
      bar.value = count;
    }
    refresh();
    document.addEventListener('courseprogress', refresh);
    group.append(label, bar);
    return group;
  }

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      progress = loadProgress();
      document.dispatchEvent(new Event('courseprogress'));
    }
  });

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function link(className, label, href) {
    const anchor = element('a', className, label);
    anchor.href = href;
    return anchor;
  }

  function courseUrl(course, lesson) {
    const params = new URLSearchParams({ course: course.slug });
    if (lesson) params.set('lesson', lesson.slug);
    return `./course.html?${params}`;
  }

  function courseLessons(course) {
    return syllabus.get(course.slug).map((lesson) => publishedLessons.get(lesson.slug)).filter(Boolean);
  }

  function lessonCount(sequence) {
    return `${sequence.length} ${sequence.length === 1 ? 'lesson' : 'lessons'} available`;
  }

  function courseCard(course) {
    const card = link(`course-card course-card-${course.slug}`, undefined, courseUrl(course));
    const copy = element('div', 'course-card-copy');
    const sequence = courseLessons(course);
    card.dataset.courseKey = course.slug;
    card.dataset.courseAvailability = sequence.length ? 'available' : 'upcoming';
    const meta = element('p', 'course-card-meta');
    const marker = element('span', 'course-card-marker');
    marker.setAttribute('aria-hidden', 'true');
    const art = element('span', 'course-card-art');
    const image = element('img');
    image.src = `./assets/${course.cover}`;
    image.width = 168;
    image.height = 168;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = '';
    art.append(image);

    function refresh() {
      const complete = completedCount(sequence);
      if (complete) meta.textContent = `${complete} of ${sequence.length} complete`;
      else meta.textContent = sequence.length ? lessonCount(sequence) : 'Lessons coming soon';
    }
    refresh();
    document.addEventListener('courseprogress', refresh);
    copy.append(
      meta,
      element('h3', '', course.title),
      element('p', '', course.description),
      element('span', 'course-card-action', sequence.length ? 'Open course' : 'View syllabus'),
    );
    card.append(marker, copy, art);
    return card;
  }

  function mountCourseCatalog(catalog) {
    const cards = courses.map(courseCard);
    catalog.append(...cards);
    const entries = cards.map((card) => ({ card, marker: card.querySelector('.course-card-marker') }));
    let current;
    let frame;

    function update() {
      frame = undefined;
      const visible = entries.filter(({ card }) => !card.hidden);
      const positions = visible.map(({ marker }) => {
        const bounds = marker.getBoundingClientRect();
        return bounds.top + bounds.height / 2;
      });
      const first = positions[0] ?? 0;
      const last = positions.at(-1) ?? first;
      const remainingScroll = Math.max(0, document.documentElement.scrollHeight - Math.ceil(window.scrollY + window.innerHeight));
      const readingLine = Math.max(window.innerHeight * .62, last - remainingScroll);
      const length = last - first;
      const elapsed = Math.min(length, Math.max(0, readingLine - first));
      catalog.style.setProperty('--rail-length', `${length}px`);
      catalog.style.setProperty('--course-scroll', length ? elapsed / length : 0);

      const next = visible[positions.findLastIndex((position) => position <= readingLine)]?.card;
      if (next !== current) {
        current?.removeAttribute('data-current');
        next?.setAttribute('data-current', '');
        current = next;
      }
    }

    function scheduleUpdate() {
      if (frame === undefined) frame = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
    catalog.addEventListener('catalogfilterchange', scheduleUpdate);
    scheduleUpdate();
  }

  function courseSidebar(course, activeLesson) {
    const sidebar = element('nav', 'course-sidebar');
    sidebar.id = 'course-syllabus';
    sidebar.tabIndex = -1;
    sidebar.setAttribute('aria-label', `${course.title} course contents`);

    const title = element('h2', 'course-sidebar-title');
    const courseHome = link('', course.title, courseUrl(course));
    if (!activeLesson) courseHome.setAttribute('aria-current', 'page');
    title.append(courseHome);
    sidebar.append(title);
    const sequence = courseLessons(course);
    if (sequence.length) sidebar.append(progressMeter(sequence));

    course.modules.forEach((module, index) => {
      const dropdown = element('details', 'course-module');
      dropdown.open = activeLesson ? module.lessons.some((lesson) => lesson.slug === activeLesson.slug) : index === 0;
      dropdown.append(element('summary', '', module.title));

      const list = element('ol');
      for (const planned of module.lessons) {
        const lesson = publishedLessons.get(planned.slug);
        const item = element('li');
        if (!lesson) {
          const upcoming = element('span', 'course-lesson-link course-lesson-upcoming');
          upcoming.append(element('span', '', planned.title), element('small', '', 'Coming soon'));
          item.append(upcoming);
          list.append(item);
          continue;
        }
        const lessonLink = link('course-lesson-link', lesson.title, courseUrl(course, lesson));
        if (activeLesson === lesson) lessonLink.setAttribute('aria-current', 'page');
        function refresh() {
          const complete = progress.completed.has(lesson.slug);
          lessonLink.dataset.completed = String(complete);
          lessonLink.setAttribute('aria-label', complete ? `${lesson.title} (completed)` : lesson.title);
        }
        refresh();
        document.addEventListener('courseprogress', refresh);
        item.append(lessonLink);
        list.append(item);
      }
      dropdown.append(list);
      sidebar.append(dropdown);
    });

    return sidebar;
  }

  function codeSnippet(text, language = 'JavaScript') {
    const block = element('div', 'code-snippet');
    const bar = element('div', 'code-head');
    const copy = element('button', '', 'Copy code');
    copy.type = 'button';
    const pre = element('pre');
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', `${language} example`);
    const code = element('code', '', text);
    if (language.toLowerCase() === 'python') window.highlightPython?.(code);
    pre.append(code);
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = 'Code selected';
      }
    });
    bar.append(element('span', '', language), copy);
    block.append(bar, pre);
    return block;
  }

  function videoSection(lesson) {
    if (!/^[\w-]{11}$/.test(lesson.videoId)) {
      return element('p', 'video-notice', 'Video walkthrough coming soon.');
    }
    const section = element('section', 'video-section');
    const iframe = element('iframe', 'video-frame');
    iframe.src = `https://www.youtube-nocookie.com/embed/${lesson.videoId}`;
    iframe.title = `${lesson.title} video walkthrough`;
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    section.append(element('h2', 'video-heading', 'Video walkthrough'), iframe);
    return section;
  }

  function courseOverview(course, sequence) {
    const content = element('div', 'course-content');
    const header = element('header', 'course-intro');
    const body = element('section', 'course-lesson-body post-section');
    const totalMinutes = sequence.reduce((total, lesson) => total + lesson.minutes, 0);
    header.append(
      element('p', 'eyebrow', sequence.length ? `${lessonCount(sequence)} · ${totalMinutes} min reading` : 'Lessons coming soon'),
      element('h1', '', course.title),
      element('p', '', course.description),
    );
    if (sequence.length) {
      const start = link('button button-light', '', courseUrl(course, sequence[0]));
      function refresh() {
        const count = completedCount(sequence);
        const next = resumeLesson(course, sequence);
        if (sequence.length === 1) {
          start.textContent = count ? 'Review lesson' : `Open ${next.title}`;
        } else if (count === sequence.length) {
          start.textContent = 'Review course';
        } else {
          start.textContent = progress.last[course.slug] || count ? 'Continue course' : 'Start course';
        }
        start.href = courseUrl(course, next);
      }
      refresh();
      document.addEventListener('courseprogress', refresh);
      header.append(start);
    }
    const outcomes = element('ul');
    outcomes.append(...course.outcomes.map((outcome) => element('li', '', outcome)));
    body.append(element('h2', '', 'What you’ll learn'), outcomes);
    content.append(header, body);
    return content;
  }

  function sequenceNavigation(course, sequence, index) {
    const nav = element('nav', 'lesson-pagination');
    nav.setAttribute('aria-label', 'Lesson sequence');
    const previous = sequence[index - 1];
    const next = sequence[index + 1];
    if (previous) {
      const button = link('button button-outline', `Previous: ${previous.title}`, courseUrl(course, previous));
      button.rel = 'prev';
      nav.append(button);
    } else {
      nav.append(link('button button-outline', 'Course overview', courseUrl(course)));
    }
    if (next) {
      const button = link('button button-light', `Next: ${next.title}`, courseUrl(course, next));
      button.rel = 'next';
      nav.append(button);
    } else {
      nav.append(link('button button-light', 'All courses', './'));
    }
    return nav;
  }

  function lessonQuestion(check, index) {
    const block = element('div', 'lesson-question');
    const question = element('p', '', check.question);
    question.id = `lesson-question-${index + 1}`;
    const feedback = element('p');
    feedback.setAttribute('role', 'status');
    const options = element('div', 'lesson-options');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-labelledby', question.id);
    const choices = check.options.map((label, index) => {
      const button = element('button', '', label);
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        const correct = index === check.correctIndex;
        for (const choice of choices) {
          choice.setAttribute('aria-pressed', String(choice === button));
          delete choice.dataset.state;
        }
        button.dataset.state = correct ? 'correct' : 'incorrect';
        feedback.dataset.state = button.dataset.state;
        feedback.textContent = correct ? `Correct. ${check.explanation}` : 'Try another answer.';
      });
      return button;
    });
    options.append(...choices);
    block.append(question, options, feedback);
    return block;
  }

  function lessonCheck(checks) {
    const block = element('section', 'lesson-check');
    block.id = 'knowledge-check';
    const heading = element('h2', '', 'Knowledge check');
    heading.id = 'knowledge-check-title';
    block.setAttribute('aria-labelledby', heading.id);
    block.append(heading, ...checks.map(lessonQuestion));
    return block;
  }

  function completionButton(lesson) {
    const toolbar = element('div', 'lesson-toolbar');
    const button = element('button', 'button button-outline lesson-complete');
    button.type = 'button';
    function refresh() {
      const complete = progress.completed.has(lesson.slug);
      button.setAttribute('aria-pressed', String(complete));
      button.textContent = complete ? 'Lesson complete' : 'Mark lesson complete';
    }
    button.addEventListener('click', () => {
      if (progress.completed.has(lesson.slug)) progress.completed.delete(lesson.slug);
      else progress.completed.add(lesson.slug);
      saveProgress();
      document.dispatchEvent(new Event('courseprogress'));
    });
    refresh();
    document.addEventListener('courseprogress', refresh);
    toolbar.append(button);
    return toolbar;
  }

  function lessonContents(sections, checks, resources) {
    const nav = element('nav', 'lesson-contents');
    const heading = element('h2', '', 'On this page');
    heading.id = 'lesson-contents-title';
    nav.setAttribute('aria-labelledby', heading.id);
    const items = [...sections];
    if (checks.length) items.push({ id: 'knowledge-check', heading: 'Knowledge check' });
    if (resources.length) items.push({ id: 'lesson-resources', heading: 'Lesson resources' });
    const list = element('ul');
    for (const { id, heading: title } of items) {
      const item = element('li');
      item.append(link('', title, `#${id}`));
      list.append(item);
    }
    const meter = element('div', 'lesson-reading-progress');
    meter.dataset.lessonReadingProgress = '';
    meter.setAttribute('role', 'progressbar');
    meter.setAttribute('aria-label', 'Lesson reading progress');
    meter.setAttribute('aria-valuenow', '0');
    nav.append(heading, list, meter);
    return nav;
  }

  function lessonResources(resources) {
    const section = element('section', 'lesson-resources');
    section.id = 'lesson-resources';
    const heading = element('h2', '', 'Lesson resources');
    heading.id = 'lesson-resources-title';
    section.setAttribute('aria-labelledby', heading.id);
    const list = element('ul');
    for (const { label, href, download } of resources) {
      const item = element('li');
      if (href) {
        const resource = link('', label, href);
        if (download) resource.download = '';
        item.append(resource);
      } else {
        const placeholder = element('span', 'lesson-resource-placeholder');
        placeholder.append(element('span', '', label), element('small', '', 'Coming soon'));
        item.append(placeholder);
      }
      list.append(item);
    }
    section.append(heading, list);
    return section;
  }

  function lessonTable({ caption, headings, rows }) {
    const table = element('table', 'lesson-table');
    const header = element('tr');
    for (const label of headings) {
      const cell = element('th', '', label);
      cell.scope = 'col';
      header.append(cell);
    }
    const head = element('thead');
    head.append(header);
    const body = element('tbody');
    for (const [label, ...values] of rows) {
      const row = element('tr');
      const cell = element('th', '', label);
      cell.scope = 'row';
      row.append(cell, ...values.map((value) => element('td', '', value)));
      body.append(row);
    }
    table.append(element('caption', '', caption), head, body);
    return table;
  }

  function renderLessonSection(section) {
    const block = element('section', 'post-section');
    if (section.id) block.id = section.id;
    block.append(element('h2', '', section.heading));
    for (const paragraph of section.paragraphs || []) {
      block.append(element('p', '', paragraph));
    }
    for (const [tag, items] of [['ul', section.list], ['ol', section.orderedList]]) {
      if (!items?.length) continue;
      const list = element(tag);
      list.append(...items.map((item) => element('li', '', item)));
      block.append(list);
    }
    if (section.table) block.append(lessonTable(section.table));
    if (section.code) block.append(codeSnippet(section.code, section.language));
    if (section.practice?.length) {
      const practice = element('div', 'lesson-practice');
      for (const { prompt, answer } of section.practice) {
        const item = element('details');
        item.append(element('summary', '', prompt), element('p', '', answer));
        practice.append(item);
      }
      block.append(practice);
    }
    return block;
  }

  function renderLesson(course, lesson, sequence) {
    const content = element('article', 'course-content');
    const header = element('header', 'course-intro');
    const index = sequence.indexOf(lesson);

    header.append(
      element('p', 'eyebrow', `Lesson ${index + 1} of ${sequence.length} · ${lesson.minutes} min read`),
      element('h1', '', lesson.title),
      element('p', '', lesson.description),
    );
    if (lesson.problemUrl) header.append(link('back-link problem-link', 'View problem on LeetCode', lesson.problemUrl));
    if (lesson.sections.some((section) => section.arrayTrace)) {
      header.append(link('button button-light', 'Trace an insertion', '#insert-walkthrough'));
    }

    const body = element('div', 'course-lesson-body');
    const quiz = window.lessonChecks?.[lesson.slug];
    const checks = Array.isArray(quiz) ? quiz : quiz ? [quiz] : [];
    const chapters = lesson.sections.filter((section) => section.id);
    const resources = lesson.resources ?? [];
    content.append(header);
    if (chapters.length > 1) content.append(lessonContents(chapters, checks, resources));
    body.append(videoSection(lesson));
    for (const section of lesson.sections) {
      body.append(renderLessonSection(section));
      if (section.arrayTrace) {
        const trace = element('section');
        trace.id = 'insert-walkthrough';
        trace.tabIndex = -1;
        trace.dataset.arrayTrace = '';
        body.append(trace);
      }
      if (section.arrayLab) {
        const lab = element('section');
        lab.id = 'array-lab';
        lab.tabIndex = -1;
        lab.dataset.arrayLab = '';
        body.append(lab);
      }
    }
    if (checks.length) body.append(lessonCheck(checks));
    if (resources.length) body.append(lessonResources(resources));
    body.append(completionButton(lesson));
    content.append(body, sequenceNavigation(course, sequence, index));
    return content;
  }

  function courseToolbar(course, lesson) {
    const toolbar = element('nav', 'wrap course-toolbar');
    toolbar.setAttribute('aria-label', 'Course navigation');
    const overview = link('', 'Overview', courseUrl(course));
    if (!lesson) overview.setAttribute('aria-current', 'page');
    toolbar.append(overview, link('', 'Syllabus', '#course-syllabus'));
    if (lesson?.slug === 'arrays') toolbar.append(link('', 'Practice', '#array-lab'));
    return toolbar;
  }

  function renderCourse(main) {
    const params = new URLSearchParams(window.location.search);
    const course = courses.find((entry) => entry.slug === params.get('course'));
    const lessonSlug = params.get('lesson');
    const sequence = course ? courseLessons(course) : [];
    const lesson = sequence.find((entry) => entry.slug === lessonSlug);

    if (!course || (lessonSlug && !lesson)) {
      const upcoming = course && syllabus.get(course.slug).find((entry) => entry.slug === lessonSlug);
      const heading = upcoming ? `${upcoming.title} is coming soon` : course ? 'Lesson unavailable' : 'Course unavailable';
      document.title = `${heading} · Unemployed Code`;
      const missing = element('div', 'wrap missing-post');
      missing.append(
        element('h1', '', heading),
        link('back-link', course ? `Open ${course.title}` : 'View all courses', course ? courseUrl(course) : './'),
      );
      main.append(missing);
      return;
    }

    if (lesson) {
      progress.last[course.slug] = lesson.slug;
      saveProgress();
    }
    const current = lesson || course;
    document.title = `${current.title} · Unemployed Code`;
    document.querySelector('meta[name="description"]').content = current.description;
    const wrap = element('div', 'wrap course-shell');
    wrap.append(courseSidebar(course, lesson), lesson ? renderLesson(course, lesson, sequence) : courseOverview(course, sequence));
    main.append(courseToolbar(course, lesson), wrap);
    if (lesson?.slug === 'arrays') {
      window.mountArrayTrace?.();
      window.mountArrayLab?.();
    }
  }

  const catalog = document.querySelector('[data-course-catalog]');
  if (catalog) mountCourseCatalog(catalog);
  const player = document.querySelector('[data-course]');
  if (player) renderCourse(player);

  const menu = document.querySelector('.course-menu');
  const activeCourse = new URLSearchParams(window.location.search).get('course');
  for (const item of document.querySelectorAll('[data-nav-course]')) {
    if (item.dataset.navCourse === activeCourse) item.setAttribute('aria-current', 'true');
  }

  if (menu) {
    const summary = menu.querySelector('summary');
    summary.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      menu.open = true;
      const destinations = [...menu.querySelectorAll('a')].filter((link) => link.getClientRects().length);
      const destination = event.key === 'ArrowDown' ? destinations[0] : destinations.at(-1);
      destination?.focus();
    });

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) menu.open = false;
    });
    menu.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    });
    document.addEventListener('pointerdown', (event) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener('keydown', (event) => {
      if (!menu.open || event.key !== 'Escape') return;
      event.preventDefault();
      menu.open = false;
      summary.focus();
    });
  }

  const directory = document.querySelector('.site-directory');
  const directoryTrigger = document.querySelector('[data-directory-open]');
  if (directoryTrigger && typeof directory?.showModal === 'function') {
    directoryTrigger.hidden = false;
    directoryTrigger.closest('.site-header').setAttribute('data-directory-ready', '');
    directoryTrigger.addEventListener('click', () => {
      if (menu) menu.open = false;
      directory.showModal();
    });
    directory.addEventListener('click', (event) => {
      if (event.target === directory || event.target.closest('a[href]')) directory.close();
    });
  }
})();
