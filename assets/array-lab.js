(() => {
  'use strict';

  function mount(root) {
    if (root.hasAttribute('data-array-lab-mounted')) return;
    root.setAttribute('data-array-lab-mounted', '');

    const values = [8, 3, 12, 5, 9];
    const lab = document.createElement('section');
    lab.className = 'array-lab';
    lab.setAttribute('aria-label', 'Static array lab');
    lab.innerHTML = `
      <div class="array-lab-heading">
        <h2>Static array lab</h2>
        <p>Five slots, indexed from 0 to 4. Writing changes a value while the length stays fixed.</p>
      </div>
      <div class="array-lab-cells" role="group" aria-label="Array slots"></div>
      <form class="array-lab-controls" novalidate>
        <label>Index <input name="index" type="number" step="1" value="2"></label>
        <label>Value to write <input name="value" type="number" step="any" value="42"></label>
        <div class="array-lab-actions">
          <button type="submit" value="read">Read</button>
          <button type="submit" value="write">Write</button>
        </div>
      </form>
      <div class="array-lab-feedback">
        <p role="status">Index 2 is selected. Read or overwrite its value.</p>
        <button class="array-lab-boundary" type="button">Try index 5</button>
      </div>
    `;
    root.append(lab);

    const cells = lab.querySelector('.array-lab-cells');
    const form = lab.querySelector('form');
    const indexInput = form.elements.namedItem('index');
    const valueInput = form.elements.namedItem('value');
    const feedback = lab.querySelector('.array-lab-feedback');
    const message = feedback.querySelector('[role="status"]');
    const boundary = feedback.querySelector('button');
    let animation;

    const buttons = values.map((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'array-lab-cell';

      const label = document.createElement('span');
      label.className = 'array-lab-index';
      label.textContent = `[${index}]`;
      const value = document.createElement('span');
      value.className = 'array-lab-value';

      button.append(label, value);
      button.addEventListener('click', () => {
        indexInput.value = index;
        selectIndex();
        showFeedback(`Index ${index} selected.`);
      });
      cells.append(button);
      return button;
    });

    function showFeedback(text, state) {
      message.textContent = text;
      feedback.dataset.state = state || 'ready';
    }

    function updateCell(index) {
      const button = buttons[index];
      button.querySelector('.array-lab-value').textContent = values[index];
      button.setAttribute('aria-label', `Index ${index}, value ${values[index]}`);
    }

    function selectIndex() {
      const selected = indexInput.valueAsNumber;
      if (animation) animation.cancel();
      indexInput.removeAttribute('aria-invalid');
      buttons.forEach((button, index) => {
        button.setAttribute('aria-pressed', String(index === selected));
        delete button.dataset.operation;
      });
    }

    function operate(operation) {
      selectIndex();
      valueInput.removeAttribute('aria-invalid');
      const index = indexInput.valueAsNumber;

      if (!Number.isInteger(index)) {
        indexInput.setAttribute('aria-invalid', 'true');
        showFeedback('Enter a whole number for the index.', 'invalid');
        return;
      }
      if (index < 0 || index >= values.length) {
        indexInput.setAttribute('aria-invalid', 'true');
        showFeedback(`Index ${index} is out of bounds. The valid indexes are 0 through ${values.length - 1}.`, 'invalid');
        return;
      }

      const previous = values[index];
      if (operation === 'write') {
        const value = valueInput.valueAsNumber;
        if (!Number.isFinite(value)) {
          valueInput.setAttribute('aria-invalid', 'true');
          showFeedback('Enter a number to write into the selected slot.', 'invalid');
          return;
        }
        values[index] = value;
        updateCell(index);
        showFeedback(`array[${index}] changed from ${previous} to ${value}. Length is still ${values.length}.`, 'write');
      } else {
        showFeedback(`array[${index}] holds ${previous}.`, 'read');
      }

      const button = buttons[index];
      button.dataset.operation = operation;
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && button.animate) {
        animation = button.animate(
          [{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }],
          { duration: 330, easing: 'ease-out' },
        );
      }
    }

    indexInput.addEventListener('input', () => {
      selectIndex();
      showFeedback('Choose Read or Write to use this index.');
    });
    valueInput.addEventListener('input', () => valueInput.removeAttribute('aria-invalid'));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      operate(event.submitter?.value === 'write' ? 'write' : 'read');
    });
    boundary.addEventListener('click', () => {
      indexInput.value = values.length;
      operate('read');
    });

    buttons.forEach((_, index) => updateCell(index));
    selectIndex();
  }

  window.mountArrayLab = () => document.querySelectorAll('[data-array-lab]').forEach(mount);
})();
