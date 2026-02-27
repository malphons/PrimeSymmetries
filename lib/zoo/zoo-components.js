/**
 * Shared UI Components for the Finite Simple Groups Zoo
 */

// Tooltip system
export class Tooltip {
  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'tooltip';
    this.el.style.display = 'none';
    document.body.appendChild(this.el);
  }

  show(x, y, html) {
    this.el.innerHTML = html;
    this.el.style.display = 'block';
    const rect = this.el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = x + 12;
    let top = y - 8;
    if (left + rect.width > vw - 16) left = x - rect.width - 12;
    if (top + rect.height > vh - 16) top = y - rect.height + 8;
    if (top < 16) top = 16;
    this.el.style.left = left + 'px';
    this.el.style.top = top + 'px';
  }

  hide() {
    this.el.style.display = 'none';
  }
}

// Slider factory
export function createSlider(container, { label, min, max, value, step = 1, onChange, format }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'slider-control';
  wrapper.style.cssText = 'display:flex;align-items:center;gap:12px;flex:1';

  const labelEl = document.createElement('span');
  labelEl.className = 'label';
  labelEl.textContent = label;

  const input = document.createElement('input');
  input.type = 'range';
  input.min = min;
  input.max = max;
  input.value = value;
  input.step = step;
  input.style.flex = '1';

  const valueEl = document.createElement('span');
  valueEl.className = 'text-mono text-accent';
  valueEl.style.cssText = 'min-width:3em;text-align:right;font-size:0.875rem';
  valueEl.textContent = format ? format(value) : value;

  input.addEventListener('input', () => {
    const v = Number(input.value);
    valueEl.textContent = format ? format(v) : v;
    if (onChange) onChange(v);
  });

  wrapper.append(labelEl, input, valueEl);
  container.appendChild(wrapper);
  return { input, setValue: (v) => { input.value = v; valueEl.textContent = format ? format(v) : v; } };
}

// Transport controls (play/pause/step)
export function createTransport(container, { onPlay, onPause, onStep, onReset }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'flex gap-sm';

  const buttons = [
    { icon: '&#9654;', title: 'Play', action: onPlay, cls: 'btn-play' },
    { icon: '&#9646;&#9646;', title: 'Pause', action: onPause, cls: 'btn-pause' },
    { icon: '&#9654;|', title: 'Step', action: onStep, cls: 'btn-step' },
    { icon: '&#8634;', title: 'Reset', action: onReset, cls: 'btn-reset' },
  ];

  const btnEls = {};
  buttons.forEach(b => {
    const btn = document.createElement('button');
    btn.className = `btn ${b.cls}`;
    btn.innerHTML = b.icon;
    btn.title = b.title;
    btn.addEventListener('click', b.action);
    wrapper.appendChild(btn);
    btnEls[b.cls] = btn;
  });

  container.appendChild(wrapper);
  return btnEls;
}

// Tab bar
export function createTabs(container, tabs, onChange) {
  const bar = document.createElement('div');
  bar.className = 'tab-bar';

  tabs.forEach((t, i) => {
    const btn = document.createElement('button');
    btn.className = 'tab' + (i === 0 ? ' active' : '');
    btn.textContent = t.label;
    btn.dataset.value = t.value;
    btn.addEventListener('click', () => {
      bar.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (onChange) onChange(t.value);
    });
    bar.appendChild(btn);
  });

  container.appendChild(bar);
  return bar;
}

// Button group (discrete selector)
export function createButtonGroup(container, options, onChange) {
  const wrapper = document.createElement('div');
  wrapper.className = 'flex gap-sm';
  wrapper.style.flexWrap = 'wrap';

  options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'btn' + (i === 0 ? ' btn-primary' : '');
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      wrapper.querySelectorAll('.btn').forEach(b => b.classList.remove('btn-primary'));
      btn.classList.add('btn-primary');
      if (onChange) onChange(opt.value);
    });
    wrapper.appendChild(btn);
  });

  container.appendChild(wrapper);
  return wrapper;
}

// Info panel
export function createInfoPanel(container, { title, content }) {
  const panel = document.createElement('div');
  panel.className = 'info-panel';

  if (title) {
    const h = document.createElement('h4');
    h.textContent = title;
    panel.appendChild(h);
  }

  const p = document.createElement('p');
  p.innerHTML = content;
  panel.appendChild(p);

  container.appendChild(panel);
  return { panel, update: (html) => { p.innerHTML = html; } };
}

// Loading spinner
export function showLoading(container) {
  const spinner = document.createElement('div');
  spinner.className = 'loading-spinner';
  spinner.innerHTML = `
    <svg width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--text-accent)"
        stroke-width="2" stroke-dasharray="80" stroke-linecap="round">
        <animateTransform attributeName="transform" type="rotate"
          from="0 20 20" to="360 20 20" dur="1s" repeatCount="indefinite"/>
      </circle>
    </svg>
  `;
  spinner.style.cssText = 'display:flex;align-items:center;justify-content:center;padding:2rem;';
  container.appendChild(spinner);
  return () => spinner.remove();
}

// Color utilities
export function hexToRgba(hex, alpha = 1) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Math helpers
export function mod(a, n) {
  return ((a % n) + n) % n;
}

export function gcd(a, b) {
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

export function isPrime(n) {
  if (n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function factorial(n) {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
