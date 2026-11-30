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
      symbol: 'A[i]',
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
      symbol: '2 + 7 = 9',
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
      symbol: '>_',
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
    const card = link('course-card', undefined, courseUrl(course));
    const art = element('div', `course-card-art ${course.slug}`);
    art.setAttribute('aria-hidden', 'true');
    art.append(element('span', '', course.symbol));
    const copy = element('div', 'course-card-copy');
    const sequence = courseLessons(course);
    const meta = element('p', 'course-card-meta');
    function refresh() {
      const complete = completedCount(sequence);
      if (complete) meta.textContent = `${complete} of ${sequence.length} complete`;
      else meta.textContent = sequence.length ? lessonCount(sequence) : 'Coming soon';
    }
    refresh();
    document.addEventListener('courseprogress', refresh);
    copy.append(
      meta,
      element('h3', '', course.title),
      element('p', '', course.description),
      element('span', 'course-card-action', 'View course'),
    );
    card.append(art, copy);
    return card;
  }

  function courseSidebar(course, activeLesson) {
    const sidebar = element('nav', 'course-sidebar');
    sidebar.setAttribute('aria-label', `${course.title} course contents`);

    const title = element('h2', 'course-sidebar-title');
    const courseHome = link('', course.title, courseUrl(course));
    if (!activeLesson) courseHome.setAttribute('aria-current', 'page');
    title.append(courseHome);
    sidebar.append(title);
    const sequence = courseLessons(course);
    if (sequence.length) sidebar.append(progressMeter(sequence));
    else sidebar.append(element('p', 'course-sidebar-meta', 'Lessons coming soon'));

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
    const section = element('section', 'video-section');
    section.append(element('h2', 'video-heading', 'Video walkthrough'));
    if (/^[\w-]{11}$/.test(lesson.videoId)) {
      const iframe = element('iframe', 'video-frame');
      iframe.src = `https://www.youtube-nocookie.com/embed/${lesson.videoId}`;
      iframe.title = `${lesson.title} video walkthrough`;
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      section.append(iframe);
    } else {
      const notice = element('div', 'video-placeholder');
      const play = element('span', 'play-icon');
      play.setAttribute('aria-hidden', 'true');
      notice.append(play, element('p', '', 'A walkthrough will appear here when the video is available.'));
      section.append(notice);
    }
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

  function lessonCheck(check) {
    const block = element('section', 'lesson-check');
    const feedback = element('p');
    feedback.setAttribute('role', 'status');
    const options = element('div', 'lesson-options');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', 'Answer options');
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
    block.append(element('h2', '', 'Knowledge check'), element('p', '', check.question), options, feedback);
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
    body.append(videoSection(lesson));
    for (const section of lesson.sections) {
      const block = element('section', 'post-section');
      block.append(element('h2', '', section.heading));
      for (const paragraph of section.paragraphs || []) {
        block.append(element('p', '', paragraph));
      }
      if (section.list) {
        const list = element('ul');
        list.append(...section.list.map((item) => element('li', '', item)));
        block.append(list);
      }
      if (section.code) block.append(codeSnippet(section.code, section.language));
      body.append(block);
      if (section.arrayTrace) {
        const trace = element('section');
        trace.id = 'insert-walkthrough';
        trace.dataset.arrayTrace = '';
        body.append(trace);
      }
    }
    if (lesson.slug === 'arrays') {
      const arrayLab = element('section');
      arrayLab.dataset.arrayLab = '';
      body.append(arrayLab);
    }
    const check = window.lessonChecks?.[lesson.slug];
    if (check) body.append(lessonCheck(check));
    body.append(completionButton(lesson));
    content.append(header, body, sequenceNavigation(course, sequence, index));
    return content;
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
    main.append(wrap);
    if (lesson?.slug === 'arrays') {
      window.mountArrayTrace?.();
      window.mountArrayLab?.();
    }
  }

  function renderCatalog(catalog) {
    catalog.append(...courses.map(courseCard));
    const tools = document.querySelector('[data-course-tools]');
    const input = tools.querySelector('input');
    const results = document.querySelector('[data-course-results]');
    const status = results.querySelector('[role="status"]');
    const list = results.querySelector('ul');
    const catalogLessons = courses.flatMap((course) => courseLessons(course).map((lesson) => ({ course, lesson })));
    if (catalogLessons.length) input.placeholder = `Try ${catalogLessons[0].lesson.title}`;
    input.addEventListener('input', () => {
      const query = input.value.trim().toLowerCase();
      catalog.hidden = Boolean(query);
      results.hidden = !query;
      if (!query) return;
      const words = query.split(/\s+/);
      const matches = catalogLessons.filter(({ course, lesson }) => {
        const subject = `${course.title} ${lesson.title} ${lesson.description}`.toLowerCase();
        return words.every((word) => subject.includes(word));
      });
      status.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? 'lesson' : 'lessons'} found` : 'No lessons found.';
      list.replaceChildren(...matches.map(({ course, lesson }) => {
        const item = element('li');
        item.append(link('', lesson.title, courseUrl(course, lesson)), element('span', '', course.title));
        return item;
      }));
    });
    tools.hidden = false;
  }

  const catalog = document.querySelector('[data-course-catalog]');
  if (catalog) renderCatalog(catalog);
  const player = document.querySelector('[data-course]');
  if (player) renderCourse(player);
})();
