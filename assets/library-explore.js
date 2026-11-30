(() => {
  'use strict';

  const catalog = document.querySelector('[data-course-catalog]');
  if (!catalog) return;
  const cards = [...catalog.querySelectorAll('[data-course-key][data-course-availability]')];

  function mountFeatured() {
    const tracks = document.querySelector('[data-featured-tracks]');
    const detail = document.querySelector('[data-featured-detail]');
    if (!tracks || !detail) return;

    const byCourse = new Map(cards.map(card => [card.dataset.courseKey, card]));
    const entries = [...tracks.querySelectorAll('[data-featured-track]')].flatMap(link => {
      const card = byCourse.get(link.dataset.featuredTrack);
      const title = card?.querySelector('h3')?.textContent;
      const description = card?.querySelector('.course-card-copy > p:not(.course-card-meta)')?.textContent;
      if (!title || !description) return [];
      return [{ link, title, description, availability: card.dataset.courseAvailability }];
    });
    if (entries.length < 2) return;

    const title = detail.querySelector('[data-featured-title]');
    const description = detail.querySelector('[data-featured-description]');
    const status = detail.querySelector('[data-featured-status]');
    const open = detail.querySelector('[data-featured-open]');
    const feedback = detail.querySelector('[data-featured-feedback]');
    const controls = detail.querySelector('[data-featured-controls]');
    let activeIndex = -1;

    function select(index, announce = false) {
      if (activeIndex === index) return;
      activeIndex = index;
      const active = entries[index];
      const available = active.availability === 'available';
      title.textContent = active.title;
      description.textContent = active.description;
      status.textContent = available ? 'Available now' : 'Coming soon';
      detail.dataset.availability = active.availability;
      detail.dataset.featuredCourse = active.link.dataset.featuredTrack;
      open.href = active.link.href;
      open.textContent = available ? 'Open course' : 'View syllabus';

      entries.forEach(({ link }, position) => {
        if (index === position) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      if (announce) feedback.textContent = `${active.title}. ${status.textContent}.`;
    }

    function wrapIndex(index) {
      return (index + entries.length) % entries.length;
    }

    for (const [index, entry] of entries.entries()) {
      entry.link.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') select(index);
      });
      entry.link.addEventListener('focus', () => select(index));
    }

    tracks.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const index = entries.findIndex(entry => entry.link === event.target);
      if (index < 0) return;
      let next;
      switch (event.key) {
        case 'ArrowLeft': next = wrapIndex(index - 1); break;
        case 'ArrowRight': next = wrapIndex(index + 1); break;
        case 'Home': next = 0; break;
        case 'End': next = entries.length - 1; break;
        default: return;
      }
      event.preventDefault();
      entries[next].link.focus();
    });

    for (const button of controls.querySelectorAll('[data-featured-step]')) {
      button.addEventListener('click', () => select(wrapIndex(activeIndex + Number(button.dataset.featuredStep)), true));
    }

    select(0);
    tracks.dataset.featuredReady = '';
    controls.hidden = false;
  }

  function mountFilters() {
    const toolbar = document.querySelector('[data-catalog-toolbar]');
    if (!toolbar || !cards.length) return;
    const buttons = [...toolbar.querySelectorAll('[data-catalog-filter]')];
    const filters = new Set(buttons.map(button => button.dataset.catalogFilter));
    const status = toolbar.querySelector('[data-catalog-status]');
    const emptyMessages = {
      all: 'No courses to show.',
      available: 'No courses are available yet.',
      upcoming: 'No courses are coming soon.',
    };

    function filterFromUrl() {
      const filter = new URL(window.location.href).searchParams.get('availability');
      return filters.has(filter) ? filter : 'all';
    }

    function apply(filter) {
      let count = 0;
      for (const card of cards) {
        card.hidden = filter !== 'all' && card.dataset.courseAvailability !== filter;
        if (!card.hidden) count += 1;
      }
      buttons.forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.catalogFilter === filter));
      });
      catalog.dataset.visibleCount = String(count);
      status.textContent = count === 0
        ? emptyMessages[filter]
        : `${count} ${count === 1 ? 'course' : 'courses'} shown`;
      catalog.dispatchEvent(new CustomEvent('catalogfilterchange', { detail: { filter, count } }));
    }

    for (const button of buttons) {
      button.addEventListener('click', () => {
        const filter = button.dataset.catalogFilter;
        if (filter === filterFromUrl()) return;
        const url = new URL(window.location.href);
        if (filter === 'all') url.searchParams.delete('availability');
        else url.searchParams.set('availability', filter);
        url.hash = 'courses';
        window.history.pushState(window.history.state, '', url);
        apply(filter);
      });
    }

    window.addEventListener('popstate', () => apply(filterFromUrl()));
    apply(filterFromUrl());
    toolbar.hidden = false;
  }

  mountFeatured();
  mountFilters();
})();
