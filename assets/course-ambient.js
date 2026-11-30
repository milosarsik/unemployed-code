(() => {
  'use strict';

  const canvas = document.querySelector('[data-course-ambient]');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const colors = ['#173e92', '#3b69b5', '#82b3df', '#ffffff'];
  const rings = [
    { x: .035, y: .37, radius: .32, angle: -.67, pace: .094 },
    { x: .965, y: .57, compactY: .25, radius: .36, angle: .57, pace: -.077 },
    { x: .87, y: .99, radius: .27, angle: -.32, pace: .081 },
  ];
  const fullTurn = 2 * Math.PI;
  let seed = 0x55435041;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const particles = Array.from({ length: 660 }, (_, index) => {
    const path = random() * fullTurn;
    const depth = random() * fullTurn;
    const distance = .72 + Math.cos(depth) * (.17 + .06 * Math.cos(path * 3));
    const pigment = random();
    return {
      band: index % 13 === 0 ? -1 : index % rings.length,
      x: Math.cos(path) * distance,
      y: Math.sin(path) * distance,
      z: Math.sin(depth) * .25 + Math.sin(path * 2) * .13,
      dustX: random(),
      dustY: random(),
      phase: random() * fullTurn,
      radius: .55 + random() ** 2 * 1.5,
      opacity: .34 + random() * .47,
      shade: pigment < .17 ? 0 : pigment < .52 ? 1 : pigment < .8 ? 2 : 3,
    };
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const forcedColors = window.matchMedia('(forced-colors: active)');
  const hero = document.querySelector('.library-masthead');
  let width = 0;
  let height = 0;
  let dirty = true;
  let heroInView = false;
  let frameId = 0;
  let lastFrame;
  let activeUntil = 0;
  let time = 0;
  let pointerX = -1000;
  let pointerY = -1000;

  function measure() {
    dirty = false;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const density = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2200000 / (width * height)));
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    canvas.dataset.ambientReady = '';
  }

  function dot(x, y, radius, shade, opacity) {
    context.globalAlpha = opacity;
    context.fillStyle = colors[shade];
    context.beginPath();
    context.arc(x, y, radius, 0, fullTurn);
    context.fill();
  }

  function draw() {
    const compact = width < 620;
    const scale = Math.min(width * 1.52, height);
    const poses = rings.map((ring, index) => {
      const phase = time * ring.pace + index;
      const angle = ring.angle + Math.sin(phase * 1.25) * .29;
      const tilt = .77 + Math.sin(phase) * .27;
      const centerY = compact ? ring.compactY ?? ring.y : ring.y;
      return {
        x: width * ring.x + Math.sin(phase) * scale * .035,
        y: height * centerY + Math.cos(phase) * scale * .035,
        size: scale * ring.radius,
        cos: Math.cos(angle),
        sin: Math.sin(angle),
        tiltCos: Math.cos(tilt),
        tiltSin: Math.sin(tilt),
        phase,
      };
    });
    const count = compact ? 300 : Math.min(particles.length, 360 + Math.round(width / 5));
    context.clearRect(0, 0, width, height);

    for (let index = 0; index < count; index += 1) {
      const point = particles[index];
      const pose = poses[point.band];
      let x = width * point.dustX;
      let y = height * point.dustY;
      let depth = 0;
      if (pose) {
        const driftX = point.x + Math.sin(pose.phase + point.phase) * .072;
        const driftY = point.y * pose.tiltCos - point.z * pose.tiltSin
          + Math.cos(pose.phase * 1.48 + point.phase) * .076;
        depth = point.y * pose.tiltSin + point.z * pose.tiltCos;
        const perspective = pose.size * (1 + depth * .28);
        x = pose.x + (driftX * pose.cos - driftY * pose.sin) * perspective;
        y = pose.y + (driftX * pose.sin + driftY * pose.cos) * perspective;
      }

      if (!reducedMotion.matches) {
        const dx = x - pointerX;
        const dy = y - pointerY;
        if (Math.abs(dx) < 90 && Math.abs(dy) < 90) {
          const force = Math.max(0, 1 - Math.hypot(dx, dy) / 90) * .092;
          x += dx * force;
          y += dy * force;
        }
      }
      if (x < 0 || x > width || y < 0 || y > height) continue;

      const edge = Math.abs(x / width * 2 - 1);
      const fade = .03 + edge ** (compact ? 2.75 : 2.45) * .9;
      const shimmer = .88 + Math.sin(time * .67 + point.phase) * .12;
      const opacity = point.opacity * fade * (pose ? .98 + depth * .16 : .39) * shimmer;
      const radius = point.radius * (compact ? .94 : 1) * (1 + depth * .17);
      if (point.shade === 3) dot(x, y, radius + .62, 2, opacity * .63);
      dot(x, y, radius, point.shade, opacity);
    }
    context.globalAlpha = 1;
  }

  function tick(now) {
    frameId = 0;
    if (document.hidden || forcedColors.matches) return;
    const resized = dirty;
    if (resized) measure();
    if (!width || !height) return;

    const elapsed = lastFrame === undefined ? 0 : now - lastFrame;
    if (resized || lastFrame === undefined || elapsed >= 32) {
      if (!reducedMotion.matches) time += Math.min(.1, elapsed / 1000);
      lastFrame = now;
      draw();
    }
    if (!reducedMotion.matches && (heroInView || now < activeUntil)) {
      frameId = window.requestAnimationFrame(tick);
    } else {
      lastFrame = undefined;
    }
  }

  function wake(duration = 2100) {
    if (document.hidden || forcedColors.matches) return;
    if (!reducedMotion.matches) activeUntil = Math.max(activeUntil, performance.now() + duration);
    if (!frameId) frameId = window.requestAnimationFrame(tick);
  }

  function pause() {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    activeUntil = 0;
    lastFrame = undefined;
  }

  function refresh() {
    dirty = true;
    wake();
  }

  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      heroInView = entry.isIntersecting && entry.intersectionRatio >= .2;
      if (heroInView) wake();
    }, { threshold: .2 }).observe(hero);
  }
  window.addEventListener('scroll', () => {
    if (!reducedMotion.matches) wake();
  }, { passive: true });
  window.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    wake();
  }, { passive: true });
  document.addEventListener('pointerleave', () => {
    pointerX = -1000;
    pointerY = -1000;
    if (!reducedMotion.matches) wake(1300);
  });
  window.addEventListener('resize', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('pagehide', pause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else refresh();
  });
  reducedMotion.addEventListener('change', () => {
    pause();
    wake();
  });
  forcedColors.addEventListener('change', () => {
    pause();
    if (forcedColors.matches) delete canvas.dataset.ambientReady;
    else refresh();
  });
  refresh();
})();
