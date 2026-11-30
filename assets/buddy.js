(() => {
  'use strict';

  const main = document.querySelector('body.unemployed > main');
  if (!main || document.querySelector('[data-scroll-buddy]')) return;

  const storageKey = 'unemployed-code.scroll-buddy';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const poses = {
    coffee: 'uc-buddy-coffee.webp',
    teach: 'uc-buddy-teach.webp',
    eureka: 'uc-buddy-eureka.webp',
  };

  const buddy = document.createElement('aside');
  buddy.className = 'scroll-buddy';
  buddy.dataset.scrollBuddy = '';
  buddy.dataset.pose = 'coffee';
  buddy.setAttribute('aria-label', 'Page companion');
  buddy.innerHTML = `
    <div class="scroll-buddy-lane" id="scroll-buddy-visual" aria-hidden="true">
      <div class="scroll-buddy-sprite"></div>
    </div>
    <button class="scroll-buddy-toggle" type="button" aria-controls="scroll-buddy-visual">
      <span>Buddy</span><span class="scroll-buddy-state" aria-hidden="true"></span>
    </button>
  `;

  const lane = buddy.querySelector('.scroll-buddy-lane');
  const sprite = buddy.querySelector('.scroll-buddy-sprite');
  const toggle = buddy.querySelector('button');
  const state = buddy.querySelector('.scroll-buddy-state');
  const assetDirectory = new URL('.', document.currentScript.src);

  for (const [pose, file] of Object.entries(poses)) {
    const image = document.createElement('img');
    image.dataset.buddyPose = pose;
    image.width = 480;
    image.height = 480;
    image.alt = '';
    image.decoding = 'async';
    image.src = new URL(file, assetDirectory).href;
    sprite.append(image);
  }

  function readPreference() {
    try {
      return window.localStorage.getItem(storageKey) !== 'off';
    } catch {
      return true;
    }
  }

  function savePreference() {
    try {
      window.localStorage.setItem(storageKey, enabled ? 'on' : 'off');
    } catch {
      // The current page still keeps the preference.
    }
  }

  let enabled = readPreference();
  let pending = 0;
  let settleTimer = 0;
  let previousY = window.scrollY;

  function settle() {
    if (settleTimer) window.clearTimeout(settleTimer);
    settleTimer = 0;
    buddy.style.removeProperty('--buddy-bob');
  }

  function updatePosition() {
    pending = 0;
    const y = Math.max(0, window.scrollY);
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    const progress = enabled && !reducedMotion.matches && distance > 1 ? Math.min(1, y / distance) : 0;
    buddy.style.setProperty('--buddy-progress', progress.toFixed(4));
    buddy.dataset.pose = progress >= .9 ? 'eureka' : progress >= .2 ? 'teach' : 'coffee';

    if (enabled && !reducedMotion.matches && y !== previousY) {
      if (settleTimer) window.clearTimeout(settleTimer);
      buddy.style.setProperty('--buddy-bob', `${Math.sin(y / 13) * 3}px`);
      settleTimer = window.setTimeout(settle, 110);
    } else if (!enabled || reducedMotion.matches) {
      settle();
    }

    previousY = y;
  }

  function schedulePosition() {
    if (!pending) pending = window.requestAnimationFrame(updatePosition);
  }

  function renderPreference() {
    lane.hidden = !enabled;
    toggle.setAttribute('aria-pressed', String(enabled));
    state.textContent = enabled ? 'On' : 'Off';
    schedulePosition();
  }

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    savePreference();
    renderPreference();
  });

  window.addEventListener('scroll', schedulePosition, { passive: true });
  window.addEventListener('resize', schedulePosition);
  window.addEventListener('pageshow', schedulePosition);
  reducedMotion.addEventListener('change', schedulePosition);
  main.before(buddy);
  renderPreference();
})();
