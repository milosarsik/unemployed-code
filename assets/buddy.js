(() => {
  'use strict';

  const body = document.querySelector('body.unemployed');
  if (!body || document.querySelector('[data-scroll-buddy]')) return;

  const storageKey = 'unemployed-code.scroll-buddy';
  const pauseKey = 'unemployed-code.scroll-buddy-paused';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const course = new URLSearchParams(window.location.search).get('course');
  const courseScenes = new Map([['dsa', 'teach'], ['leetcode', 'detective'], ['interviews', 'think']]);
  const idle = courseScenes.get(course) || 'juggle';
  const directory = new URL('.', document.currentScript.src);
  const assets = {
    walk: 'uc-buddy-coffee.webp',
    juggle: 'uc-course-arrays.webp',
    teach: 'uc-buddy-teach.webp',
    detective: 'uc-course-detective.webp',
    think: 'uc-buddy-eureka.webp',
    greet: 'uc-buddy-eureka.webp',
    coffee: 'uc-buddy-coffee.webp',
  };

  const pet = document.createElement('aside');
  pet.className = 'roaming-buddy';
  pet.dataset.scrollBuddy = '';
  pet.dataset.scene = idle;
  pet.dataset.occluded = 'true';
  pet.setAttribute('aria-label', 'Page companion');
  pet.innerHTML = `
    <button class="roaming-buddy-avatar" type="button" aria-label="Greet the mascot"></button>
    <details class="roaming-buddy-settings">
      <summary aria-label="Mascot settings"><span aria-hidden="true">⋯</span></summary>
      <div class="roaming-buddy-menu">
        <button type="button" data-buddy-coffee>Coffee break</button>
        <button type="button" data-buddy-move>Move to another corner</button>
        <button type="button" data-buddy-visible>Show mascot</button>
        <button type="button" data-buddy-pause>Pause motion</button>
      </div>
    </details>
  `;

  const avatar = pet.querySelector('.roaming-buddy-avatar');
  const settings = pet.querySelector('details');
  const settingsButton = settings.querySelector('summary');
  const coffeeButton = pet.querySelector('[data-buddy-coffee]');
  const moveButton = pet.querySelector('[data-buddy-move]');
  const visibilityToggle = pet.querySelector('[data-buddy-visible]');
  const pauseToggle = pet.querySelector('[data-buddy-pause]');

  function sprite(file, layer) {
    const image = document.createElement('img');
    image.alt = '';
    image.className = layer;
    image.decoding = 'async';
    image.draggable = false;
    image.src = new URL(file, directory).href;
    return image;
  }

  for (const [scene, file] of Object.entries(assets)) {
    const art = document.createElement('span');
    art.className = 'roaming-buddy-art';
    art.dataset.buddyArt = scene;
    art.append(sprite(file, 'roaming-buddy-body'));
    if (scene === 'walk') {
      art.append(sprite(file, 'roaming-buddy-leg left'), sprite(file, 'roaming-buddy-leg right'));
    }
    if (scene === 'juggle') {
      for (const color of ['green', 'gold', 'red']) {
        art.append(sprite(file, `roaming-buddy-block ${color}`));
      }
    }
    if (scene === 'think' || scene === 'greet') art.append(sprite(file, 'roaming-buddy-bulb'));
    if (scene === 'coffee') {
      art.insertAdjacentHTML('beforeend', `
        <span class="roaming-buddy-coffee-station" aria-hidden="true">
          <span class="roaming-buddy-coffee-machine"></span>
          <span class="roaming-buddy-coffee-stream"></span>
          <span class="roaming-buddy-coffee-cup"></span>
          <span class="roaming-buddy-coffee-steam"></span>
        </span>
      `);
    }
    avatar.append(art);
  }

  function read(key, value) {
    try { return window.localStorage.getItem(key) === value; } catch { return false; }
  }

  function persist(key, value) {
    try { window.localStorage.setItem(key, value); } catch { /* Preference stays in memory. */ }
  }

  let visible = !read(storageKey, 'off');
  let paused = read(pauseKey, 'on');
  let dock;
  let frame = 0;
  let scrollY = window.scrollY;
  let lastTravel = 0;
  let sceneTimer = 0;
  let moveTimer = 0;
  let motionRequested = false;
  let cornerRequested = false;
  let coffeeRequested = false;
  let nextCoffee = Date.now() + (course ? 21000 : 6500);
  let nextWalk = Date.now() + 13500;
  let drag;
  let manualDockUntil = 0;
  let suppressClickUntil = 0;

  const stopsMotion = () => paused || reduced.matches;
  const occupied = (x, y, width, height, boxes) => boxes.some(box => (
    box.top < y + height + 3 && box.bottom > y - 3 && box.left < x + width + 3 && box.right > x - 3
  ));

  function setScene(scene) {
    pet.dataset.scene = scene;
  }

  function rest() {
    window.clearTimeout(sceneTimer);
    window.clearTimeout(moveTimer);
    pet.dataset.walking = 'false';
    setScene(idle);
  }

  function setDock(point) {
    dock = point;
    pet.dataset.edge = point.x < window.innerWidth / 2 ? 'left' : 'right';
    pet.dataset.menuDown = String(point.y < window.innerHeight / 2);
    pet.style.setProperty('--pet-x', `${point.x}px`);
    pet.style.setProperty('--pet-y', `${point.y}px`);
  }

  function clampDock(x, y) {
    const right = document.documentElement.clientWidth - pet.offsetWidth - 12;
    const bottom = window.innerHeight - pet.offsetHeight - 12;
    return {
      x: Math.round(Math.max(12, Math.min(right, x))),
      y: Math.round(Math.max(24, Math.min(bottom, y))),
    };
  }

  function takeCoffeeBreak() {
    rest();
    setScene('coffee');
    nextCoffee = Date.now() + 37000;
    nextWalk = Date.now() + 19500;
    sceneTimer = window.setTimeout(rest, 11900);
  }

  function place() {
    frame = 0;
    if (drag?.active || (settings.open && dock)) return;

    const coffee = coffeeRequested && visible && !stopsMotion();
    const canWander = !stopsMotion() && !pet.querySelector(':focus-visible') &&
      pet.dataset.scene === idle && Date.now() >= manualDockUntil;
    const roam = visible && (cornerRequested || (motionRequested && canWander));
    motionRequested = false;
    cornerRequested = false;
    coffeeRequested = false;

    const w = pet.offsetWidth;
    const h = pet.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const protectedContent = document.querySelectorAll(
      'main :is(a[href], button, input, select, textarea, summary), .site-header, .site-footer'
    );
    const boxes = Array.from(protectedContent, element => element.getBoundingClientRect());
    const lettering = document.createRange();
    for (const text of document.querySelectorAll('main :is(h1, h2, h3), .library-intro p, .catalog-intro p')) {
      const bounds = text.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= vh) continue;
      lettering.selectNodeContents(text);
      boxes.push(...lettering.getClientRects());
    }
    const visibleBoxes = boxes.filter(box => box.width && box.height && box.bottom > 0 && box.top < vh);
    const upper = Math.min(90, Math.max(12, vh - h - 10));
    const lower = Math.max(upper, vh - h - 12);
    const left = 12;
    const right = Math.max(left, vw - w - left);
    const heights = [...new Set([1, .9, .82, .7, .6, .5, .38, .26, .13, 0]
      .map(fraction => Math.round(upper + fraction * (lower - upper))))];
    const options = heights.flatMap(y => [{ x: right, y }, { x: left, y }])
      .filter(point => !occupied(point.x, point.y, w, h, visibleBoxes));
    const index = options.findIndex(point => dock?.x === point.x && dock?.y === point.y);
    const safeDock = dock && dock.x + w <= vw && dock.y + h <= vh && !occupied(dock.x, dock.y, w, h, visibleBoxes);
    let next = options[0] || (safeDock ? dock : undefined);
    if (roam && options.length) next = options[(index + 1) % options.length];
    else if (!coffee && safeDock) next = dock;
    const wasOccluded = pet.dataset.occluded === 'true';
    pet.dataset.occluded = String(!next);
    if (!next) return;
    if (next.x === dock?.x && next.y === dock?.y) {
      if (coffee) takeCoffeeBreak();
      return;
    }

    const old = dock;
    const safeTravel = old && safeDock && !wasOccluded && visible && !stopsMotion();
    rest();
    pet.dataset.walking = String(Boolean(safeTravel));
    if (safeTravel) {
      pet.dataset.direction = next.x < old.x ? 'left' : 'right';
      const duration = Math.round(Math.min(2100, Math.max(640, Math.hypot(next.x - old.x, next.y - old.y) * 1.6)));
      pet.style.setProperty('--pet-travel', `${duration}ms`);
      setScene('walk');
      moveTimer = window.setTimeout(coffee ? takeCoffeeBreak : rest, duration);
    } else if (coffee) takeCoffeeBreak();
    setDock(next);
  }

  function schedule(roam = false) {
    motionRequested ||= roam;
    if (!frame) frame = window.requestAnimationFrame(place);
  }

  function react(scene) {
    if (!visible || stopsMotion() || pet.dataset.walking === 'true') return;
    window.clearTimeout(sceneTimer);
    setScene(scene);
    sceneTimer = window.setTimeout(rest, 2200);
  }

  function reflect() {
    rest();
    pet.dataset.visible = String(visible);
    pet.dataset.paused = String(stopsMotion());
    avatar.hidden = !visible;
    visibilityToggle.setAttribute('aria-pressed', String(visible));
    pauseToggle.setAttribute('aria-pressed', String(stopsMotion()));
    pauseToggle.disabled = reduced.matches || !visible;
    coffeeButton.disabled = !visible || stopsMotion();
    moveButton.disabled = !visible;
    schedule();
  }

  avatar.addEventListener('click', (event) => {
    if (event.detail === 0 || Date.now() >= suppressClickUntil) react('greet');
  });

  avatar.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    const bounds = pet.getBoundingClientRect();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: bounds.left, top: bounds.top, active: false };
    avatar.setPointerCapture(event.pointerId);
  });

  avatar.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      settings.open = false;
      pet.dataset.dragging = 'true';
      rest();
    }
    setDock(clampDock(drag.left + dx, drag.top + dy));
  });

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    if (drag.active) {
      manualDockUntil = Date.now() + 18000;
      suppressClickUntil = Date.now() + 350;
    }
    drag = undefined;
    delete pet.dataset.dragging;
    schedule();
  }

  avatar.addEventListener('pointerup', endDrag);
  avatar.addEventListener('lostpointercapture', endDrag);

  coffeeButton.addEventListener('click', () => {
    settings.open = false;
    settingsButton.focus({ preventScroll: true });
    coffeeRequested = true;
    schedule();
  });
  moveButton.addEventListener('click', () => {
    settings.open = false;
    settingsButton.focus({ preventScroll: true });
    manualDockUntil = 0;
    cornerRequested = true;
    schedule();
  });
  visibilityToggle.addEventListener('click', () => {
    visible = !visible;
    persist(storageKey, visible ? 'on' : 'off');
    settings.open = false;
    settingsButton.focus({ preventScroll: true });
    reflect();
  });
  pauseToggle.addEventListener('click', () => {
    paused = !paused;
    persist(pauseKey, paused ? 'on' : 'off');
    reflect();
  });

  body.addEventListener('click', event => {
    if (!pet.contains(event.target)) settings.open = false;
    if (event.target.closest('.lesson-check button[data-state="incorrect"]')) react('think');
    else if (event.target.closest('.array-lab-actions button')) react('detective');
    else if (event.target.closest('.lesson-complete[aria-pressed="true"], .lesson-check button[data-state="correct"], [data-trace-next]')) react('greet');
    schedule();
  });
  settings.addEventListener('toggle', () => schedule());
  pet.addEventListener('keydown', event => {
    if (event.key === 'Escape' && settings.open) {
      settings.open = false;
      settingsButton.focus();
    }
  });

  window.addEventListener('scroll', () => {
    const now = Date.now();
    const step = Math.abs(window.scrollY - scrollY) >= 135 && now - lastTravel > 1050;
    if (step) {
      scrollY = window.scrollY;
      lastTravel = now;
    }
    schedule(step);
  }, { passive: true });
  window.addEventListener('resize', () => {
    if (settings.open && dock) setDock(clampDock(dock.x, dock.y));
    schedule();
  });
  body.addEventListener('toggle', () => schedule(), true);
  function restorePreference() {
    visible = !read(storageKey, 'off');
    paused = read(pauseKey, 'on');
    reflect();
  }

  window.addEventListener('pageshow', event => {
    if (event.persisted) restorePreference();
    else schedule();
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === pauseKey || event.key === null) restorePreference();
  });
  reduced.addEventListener('change', reflect);
  window.setInterval(() => {
    if (document.hidden || !visible || stopsMotion() || settings.open || drag || pet.dataset.scene !== idle) return;
    const now = Date.now();
    if (now < manualDockUntil || pet.querySelector(':focus-visible')) return;
    if (now >= nextCoffee) {
      coffeeRequested = true;
      schedule();
    } else if (now >= nextWalk) {
      nextWalk = now + 12500;
      schedule(true);
    }
  }, 1750);

  body.append(pet);
  reflect();
})();
