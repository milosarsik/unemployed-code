(() => {
  'use strict';

  const frames = [
    {
      values: [10, 20, 30, 40, null],
      length: 4,
      code: 'index = 2\nvalue = 25',
      note: 'Four slots hold active values. Index 4 is available.',
    },
    {
      values: [10, 20, 30, 40, 40],
      length: 4,
      code: 'slots[4] = slots[3]',
      source: 3,
      target: 4,
      note: 'Copy 40 from index 3 to index 4. Both slots hold 40 while length stays 4.',
    },
    {
      values: [10, 20, 30, 30, 40],
      length: 4,
      code: 'slots[3] = slots[2]',
      source: 2,
      target: 3,
      note: 'Copy 30 from index 2 to index 3. Both slots hold 30, and 40 is already in place.',
    },
    {
      values: [10, 20, 25, 30, 40],
      length: 5,
      code: 'slots[2] = value\nlength += 1',
      target: 2,
      note: 'Write 25 at index 2 and increase length from 4 to 5.',
    },
  ];

  function mount(root) {
    if (root.hasAttribute('data-array-trace-mounted')) return;
    root.setAttribute('data-array-trace-mounted', '');
    root.setAttribute('aria-label', 'Static array insertion');
    root.classList.add('array-trace');
    root.innerHTML = `
      <h2>Trace an insertion</h2>
      <p class="array-trace-intro">Insert 25 at index 2 by copying each value one slot to the right.</p>
      <pre class="array-trace-code"><code></code></pre>
      <div class="array-trace-board">
        <ol class="array-trace-cells" role="list" aria-label="Array storage"></ol>
      </div>
      <div class="array-trace-meta">
        <p>Capacity <strong>${frames[0].values.length}</strong></p>
        <p>Length <strong class="array-trace-length"></strong></p>
      </div>
      <p class="array-trace-status" role="status" aria-atomic="true"></p>
      <div class="array-trace-controls">
        <button type="button" data-trace-prev>Previous</button>
        <button type="button" data-trace-next>Next step</button>
        <button type="button" data-trace-reset>Reset</button>
      </div>
    `;

    const board = root.querySelector('.array-trace-board');
    const list = root.querySelector('.array-trace-cells');
    const code = root.querySelector('.array-trace-code code');
    const length = root.querySelector('.array-trace-length');
    const status = root.querySelector('.array-trace-status');
    const previous = root.querySelector('[data-trace-prev]');
    const next = root.querySelector('[data-trace-next]');
    const reset = root.querySelector('[data-trace-reset]');
    const cells = frames[0].values.map((_, index) => {
      const slot = document.createElement('li');
      slot.className = 'array-trace-cell';
      const label = document.createElement('span');
      label.className = 'array-trace-index';
      label.textContent = `[${index}]`;
      const value = document.createElement('span');
      value.className = 'array-trace-value';
      slot.append(label, value);
      list.append(slot);
      return { slot, value };
    });
    let current = 0;
    let clearMotion;

    function animateCopy(frame) {
      if (frame.target === undefined || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const destination = cells[frame.target];
      const token = document.createElement('span');
      if (!token.animate) return;

      const boardBox = board.getBoundingClientRect();
      const targetBox = destination.value.getBoundingClientRect();
      const sourceBox = frame.source === undefined ? targetBox : cells[frame.source].value.getBoundingClientRect();
      const dx = targetBox.left + targetBox.width / 2 - sourceBox.left - sourceBox.width / 2;
      const dy = frame.source === undefined ? 20 : targetBox.top - sourceBox.top;

      token.className = 'array-trace-flyer';
      token.setAttribute('aria-hidden', 'true');
      token.textContent = frame.values[frame.target];
      token.style.left = `${sourceBox.left - boardBox.left + sourceBox.width / 2}px`;
      token.style.top = `${sourceBox.top - boardBox.top + sourceBox.height / 2 - (frame.source === undefined ? dy : 0)}px`;
      board.append(token);
      destination.slot.setAttribute('data-arriving', '');
      const motion = token.animate([
        { translate: '0 0' },
        { translate: `${dx / 2}px ${dy / 2 - 13}px` },
        { translate: `${dx}px ${dy}px` },
      ], { duration: 420, easing: 'ease-in-out' });

      clearMotion = () => {
        motion.onfinish = null;
        motion.cancel();
        token.remove();
        destination.slot.removeAttribute('data-arriving');
        clearMotion = undefined;
      };
      motion.onfinish = clearMotion;
    }

    function show(index, animate = false) {
      clearMotion?.();
      current = index;
      const frame = frames[current];
      code.textContent = frame.code;
      length.textContent = frame.length;
      frame.values.forEach((value, slotIndex) => {
        const cell = cells[slotIndex];
        cell.value.textContent = value === null ? '_' : value;
        cell.slot.setAttribute('aria-label', `Index ${slotIndex}, ${value === null ? 'empty' : value}`);
        cell.slot.dataset.state = slotIndex === frame.target
          ? 'target'
          : slotIndex === frame.source ? 'source' : value === null ? 'empty' : 'filled';
      });

      status.textContent = `Step ${current + 1} of ${frames.length}. ${frame.note}`;
      previous.setAttribute('aria-disabled', String(current === 0));
      next.setAttribute('aria-disabled', String(current === frames.length - 1));

      if (animate) animateCopy(frame);
    }

    function step(direction) {
      const index = current + direction;
      if (index >= 0 && index < frames.length) show(index, direction > 0);
    }

    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    reset.addEventListener('click', () => show(0));
    root.querySelector('.array-trace-controls').addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    show(0);
  }

  window.mountArrayTrace = () => document.querySelectorAll('[data-array-trace]').forEach(mount);
})();
