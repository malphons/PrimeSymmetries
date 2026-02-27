/**
 * PrimeSymmetries - Main Application
 * Cyclic Groups Z_p
 */
import { PRIMES, primitiveRoots, elementOrder, isPrime } from './data.js';
import { createPolygonRotation } from './viz/polygon-rotations.js';
import { createModularClock } from './viz/modular-clock.js';
import { createSubgroupLattice } from './viz/subgroup-lattice.js';
import { initZooNav } from '../lib/zoo/zoo-nav.js';

// Initialize navigation
initZooNav('Cyclic Groups Z_p', '#4ECDC4');

// State
let currentP = 7;
let polygonViz, clockViz, latticeViz;

// Build page
function init() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="container">
      <div class="page-intro">
        <span class="symbol">Z_p</span>
        <h1>Cyclic Groups of Prime Order</h1>
        <p>The simplest infinite family of finite simple groups. Every cyclic group of prime order p
           is isomorphic to the integers modulo p under addition, and can be visualized as the
           rotational symmetries of a regular p-gon.</p>
      </div>

      <div class="page-layout">
        <!-- Viz 1: Polygon Rotations -->
        <section class="viz-section">
          <div class="viz-section-header">
            <h2>Regular Polygon Rotations</h2>
            <span class="label" id="group-label">Z₇</span>
          </div>
          <div class="viz-section-body">
            <div class="viz-main" id="polygon-viz"></div>
            <div class="viz-sidebar">
              <div>
                <h4>About</h4>
                <p>Each vertex represents an element of Z_p. Click a vertex k to apply the rotation r^k,
                   which shifts every element by k positions.</p>
              </div>
              <div>
                <h4>Generator</h4>
                <p class="info-text" id="generator-info">Loading...</p>
              </div>
              <div>
                <h4>Properties</h4>
                <p class="info-text" id="properties-info">Loading...</p>
              </div>
            </div>
          </div>
          <div class="viz-controls-bar">
            <span class="label">Prime p:</span>
            <div id="prime-buttons" class="flex gap-sm" style="flex-wrap: wrap;"></div>
          </div>
        </section>

        <!-- Viz 2: Modular Arithmetic Clock -->
        <section class="viz-section">
          <div class="viz-section-header">
            <h2>Modular Arithmetic</h2>
            <div class="tab-bar" id="mode-tabs"></div>
          </div>
          <div class="viz-section-body">
            <div class="viz-main" id="clock-viz"></div>
            <div class="viz-sidebar">
              <div>
                <h4>Cayley Table</h4>
                <div id="cayley-table" style="overflow: auto; max-height: 300px;"></div>
              </div>
              <div>
                <h4>Primitive Roots</h4>
                <p class="info-text" id="roots-info">Loading...</p>
              </div>
            </div>
          </div>
          <div class="viz-controls-bar">
            <span class="label">Select two elements on the clock to see their sum or product mod p.</span>
            <span class="label" style="color: #ffd700;">■ = primitive root (generator of Z_p*)</span>
          </div>
        </section>

        <!-- Viz 3: Subgroup Lattice -->
        <section class="viz-section">
          <div class="viz-section-header">
            <h2>Subgroup Lattice</h2>
            <span class="label" id="lattice-label">Z₁₂</span>
          </div>
          <div class="viz-section-body">
            <div class="viz-main" id="lattice-viz"></div>
            <div class="viz-sidebar">
              <div>
                <h4>About</h4>
                <p>For prime p, Z_p is <em>simple</em>: it has no proper nontrivial subgroups.
                   For composite n, Z_n has subgroups corresponding to every divisor of n.</p>
              </div>
              <div>
                <h4>Simplicity</h4>
                <p class="info-text" id="simplicity-info">Loading...</p>
              </div>
            </div>
          </div>
          <div class="viz-controls-bar">
            <span class="label">n:</span>
            <input type="range" id="lattice-slider" min="2" max="60" value="12" style="flex:1">
            <span class="text-mono text-accent" id="lattice-value">12</span>
          </div>
        </section>
      </div>
    </div>
  `;

  initVisualizations();
  initControls();
}

function initVisualizations() {
  polygonViz = createPolygonRotation(document.getElementById('polygon-viz'), currentP);
  clockViz = createModularClock(
    document.getElementById('clock-viz'),
    document.getElementById('cayley-table'),
    currentP
  );
  latticeViz = createSubgroupLattice(document.getElementById('lattice-viz'), 12);

  updateSidebar();
}

function initControls() {
  // Prime buttons
  const btnContainer = document.getElementById('prime-buttons');
  PRIMES.filter(p => p <= 31).forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'btn' + (p === currentP ? ' btn-primary' : '');
    btn.textContent = p;
    btn.addEventListener('click', () => {
      currentP = p;
      btnContainer.querySelectorAll('.btn').forEach(b => b.classList.remove('btn-primary'));
      btn.classList.add('btn-primary');
      polygonViz.setP(p);
      clockViz.setP(p);
      updateSidebar();
    });
    btnContainer.appendChild(btn);
  });

  // Mode tabs for clock
  const modeTabs = document.getElementById('mode-tabs');
  [{ label: 'Addition', value: 'addition' }, { label: 'Multiplication', value: 'multiplication' }].forEach((t, i) => {
    const btn = document.createElement('button');
    btn.className = 'tab' + (i === 0 ? ' active' : '');
    btn.textContent = t.label;
    btn.addEventListener('click', () => {
      modeTabs.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      clockViz.setMode(t.value);
    });
    modeTabs.appendChild(btn);
  });

  // Lattice slider
  const slider = document.getElementById('lattice-slider');
  const sliderVal = document.getElementById('lattice-value');
  slider.addEventListener('input', () => {
    const n = Number(slider.value);
    sliderVal.textContent = n;
    latticeViz.setN(n);
    updateLatticeInfo(n);
  });

  updateLatticeInfo(12);
}

function updateSidebar() {
  const p = currentP;
  const roots = primitiveRoots(p);

  document.getElementById('group-label').textContent = `Z${subscript(p)}`;
  document.getElementById('generator-info').innerHTML =
    `r = rotation by 2π/${p} ≈ ${(360 / p).toFixed(1)}°<br>` +
    `Every non-identity element generates the whole group.`;

  document.getElementById('properties-info').innerHTML =
    `Order: ${p}<br>` +
    `Abelian: Yes<br>` +
    `Simple: Yes (p is prime)<br>` +
    `Generators: every element except 0`;

  document.getElementById('roots-info').innerHTML =
    `Z${subscript(p)}* has ${roots.length} primitive root${roots.length > 1 ? 's' : ''}:<br>` +
    `{${roots.slice(0, 10).join(', ')}${roots.length > 10 ? ', ...' : ''}}`;
}

function updateLatticeInfo(n) {
  document.getElementById('lattice-label').textContent = `Z${subscript(n)}`;
  const simple = isPrime(n);
  document.getElementById('simplicity-info').innerHTML = simple
    ? `Z${subscript(n)} is <strong style="color:#4ECDC4">simple</strong> — no proper nontrivial subgroups exist.`
    : `Z${subscript(n)} is <strong style="color:#FF6B6B">not simple</strong> — it has subgroups for each divisor of ${n}.`;
}

function subscript(n) {
  const sub = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  return String(n).split('').map(c => sub[c] || c).join('');
}

init();
