(function startIntro() {
  'use strict';

  const intro = document.querySelector('dialog.course-splash');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navigation = window.performance.getEntriesByType('navigation')[0];
  const storageKey = 'unemployed-code.intro.v1';
  if (!intro?.showModal || reducedMotion.matches || window.location.hash
      || window.scrollY > 2 || navigation?.type === 'back_forward') return;

  if (document.hidden) {
    document.addEventListener('visibilitychange', startIntro, { once: true });
    return;
  }

  try {
    if (window.sessionStorage.getItem(storageKey)) return;
  } catch {
    return;
  }

  const lines = [...intro.querySelectorAll('.course-intro-line')];
  const letterCounts = lines.map((line) => line.textContent.trim().length);
  const soundControl = intro.querySelector('[data-intro-sound]');
  const skip = intro.querySelector('[data-intro-skip]');
  const sound = window.createCourseIntroSound?.();
  const viewport = window.visualViewport;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const keyIntervals = [112, 146, 105, 130, 99, 141, 106, 125, 142, 295, 130, 148, 110];
  let timer;
  let soundOn = false;
  let replayed = false;
  let focusMain = false;

  function fitViewport() {
    if (viewport?.height > 0 && viewport.scale <= 1.02) {
      intro.style.setProperty('--intro-viewport-height', `${viewport.height}px`);
      intro.style.setProperty('--intro-viewport-top', `${Math.max(0, viewport.offsetTop)}px`);
    } else {
      intro.style.removeProperty('--intro-viewport-height');
      intro.style.removeProperty('--intro-viewport-top');
    }
  }

  function close() {
    if (intro.open) intro.close();
  }

  function skipIntro() {
    focusMain = true;
    close();
  }

  function playIntro(initialDelay) {
    window.clearTimeout(timer);
    for (const line of lines) {
      line.style.setProperty('--intro-reveal', '0%');
      line.removeAttribute('data-typing');
    }
    let lineIndex = 0;
    let letters = 0;
    let step = 0;
    lines[0].setAttribute('data-typing', '');

    function typeLetter() {
      if (!intro.open) return;
      const line = lines[lineIndex];
      const count = letterCounts[lineIndex];
      letters += 1;
      line.style.setProperty('--intro-reveal', `${letters / count * 100}%`);
      if (soundOn) sound.play();

      if (letters === count && lineIndex === lines.length - 1) {
        timer = window.setTimeout(() => {
          if (!intro.open) return;
          line.removeAttribute('data-typing');
          if (soundOn) sound.play({ enter: true });
          timer = window.setTimeout(() => {
            intro.setAttribute('data-exiting', '');
            timer = window.setTimeout(close, 230);
          }, 630);
        }, 400);
        return;
      }

      const delay = keyIntervals[step] ?? 125;
      step += 1;
      if (letters === count) {
        timer = window.setTimeout(() => {
          line.removeAttribute('data-typing');
          lineIndex += 1;
          letters = 0;
          lines[lineIndex].setAttribute('data-typing', '');
          typeLetter();
        }, delay);
      } else {
        timer = window.setTimeout(typeLetter, delay);
      }
    }

    timer = window.setTimeout(typeLetter, initialDelay);
  }

  intro.addEventListener('close', () => {
    window.clearTimeout(timer);
    listeners.abort();
    sound?.close();
    if (focusMain) document.getElementById('main')?.focus({ preventScroll: true });
  }, { once: true });

  intro.addEventListener('cancel', (event) => {
    event.preventDefault();
    skipIntro();
  }, options);
  skip.addEventListener('click', skipIntro, options);
  soundControl.hidden = !sound;
  soundControl.addEventListener('click', async () => {
    if (!sound || intro.hasAttribute('data-exiting')) return;
    if (soundOn) {
      soundOn = false;
      soundControl.textContent = 'Enable sound';
      return;
    }
    soundControl.disabled = true;
    const enabled = await sound.enable();
    if (!intro.open || intro.hasAttribute('data-exiting')) return;
    soundOn = enabled;
    soundControl.disabled = !enabled;
    soundControl.textContent = enabled ? 'Mute sound' : 'Sound unavailable';
    if (enabled && !replayed) {
      replayed = true;
      playIntro(140);
    }
  }, options);
  window.addEventListener('pagehide', close, options);
  window.addEventListener('resize', fitViewport, options);
  viewport?.addEventListener('resize', fitViewport, options);
  viewport?.addEventListener('scroll', fitViewport, options);
  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) close();
  }, options);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) close();
  }, options);

  try {
    fitViewport();
    intro.showModal();
  } catch {
    listeners.abort();
    return;
  }
  try {
    window.sessionStorage.setItem(storageKey, 'seen');
  } catch { /* The animation can finish without storage. */ }
  playIntro(690);
})();
