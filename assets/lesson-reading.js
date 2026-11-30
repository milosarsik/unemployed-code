(() => {
  'use strict';

  const main = document.querySelector('main[data-course]');
  if (!main) return;

  const fragment = document.getElementById(window.location.hash.slice(1));
  const navigation = window.performance.getEntriesByType('navigation')[0];

  // A chapter can be missing when the browser first resolves the URL fragment.
  if (fragment && fragment !== main && main.contains(fragment)
      && (!navigation || navigation.type === 'navigate') && window.scrollY === 0) {
    fragment.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  const article = main.querySelector('article.course-content');
  const contents = article?.querySelector('.lesson-contents');
  const meter = contents?.querySelector('[data-lesson-reading-progress]');
  if (!meter) return;

  const header = document.querySelector('.site-header');
  const chapters = [...contents.querySelectorAll('a[href^="#"]')].flatMap((link) => {
    const target = document.getElementById(link.hash.slice(1));
    return target && article.contains(target) ? [{ link, target }] : [];
  });
  let frame;
  let activeLink;
  let progress;
  let percentage = 0;

  function update() {
    frame = undefined;
    const top = header?.getBoundingClientRect().bottom ?? 0;
    const bottom = window.innerHeight;
    const bounds = article.getBoundingClientRect();
    const distance = Math.max(1, bounds.height - (bottom - top));
    const fraction = Math.min(1, Math.max(0, (top - bounds.top) / distance));
    if (fraction !== progress) {
      meter.style.setProperty('--lesson-progress', String(fraction));
      progress = fraction;
    }

    const nextPercentage = Math.round(fraction * 100);
    if (nextPercentage !== percentage) {
      meter.setAttribute('aria-valuenow', String(nextPercentage));
      percentage = nextPercentage;
    }

    const readingLine = top + (bottom - top) * .25;
    const nextChapter = fraction === 1
      ? chapters.at(-1)
      : chapters.findLast(({ target }) => target.getBoundingClientRect().top <= readingLine);
    const nextLink = nextChapter?.link;
    if (nextLink !== activeLink) {
      activeLink?.removeAttribute('aria-current');
      nextLink?.setAttribute('aria-current', 'location');
      activeLink = nextLink;
    }
  }

  function scheduleUpdate() {
    if (frame === undefined) frame = window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(article);
    if (header) observer.observe(header);
  }
  scheduleUpdate();
})();
