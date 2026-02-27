/**
 * Visualization 2: Modular Arithmetic Clock
 * Clock face showing addition mod p, with Cayley table heatmap
 */
import { additionTable, multiplicationTable, primitiveRoots, elementOrder } from '../data.js';

export function createModularClock(container, tableContainer, initialP = 7) {
  let p = initialP;
  let mode = 'addition'; // 'addition' or 'multiplication'
  let selectedA = null;
  let selectedB = null;

  const width = 400;
  const height = 400;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 150;

  const svg = d3.select(container)
    .append('svg')
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('width', '100%')
    .attr('style', 'max-width: 400px');

  // Clock face
  svg.append('circle')
    .attr('cx', cx).attr('cy', cy).attr('r', radius)
    .attr('fill', 'none')
    .attr('stroke', 'rgba(78, 205, 196, 0.2)')
    .attr('stroke-width', 1.5);

  const clockGroup = svg.append('g');
  const arrowGroup = svg.append('g');
  const resultGroup = svg.append('g');

  // Result display
  const resultText = svg.append('text')
    .attr('x', cx).attr('y', cy - 15)
    .attr('text-anchor', 'middle')
    .attr('fill', '#4ECDC4')
    .attr('font-family', 'JetBrains Mono, monospace')
    .attr('font-size', '18px');

  const operationText = svg.append('text')
    .attr('x', cx).attr('y', cy + 10)
    .attr('text-anchor', 'middle')
    .attr('fill', '#8892a4')
    .attr('font-family', 'JetBrains Mono, monospace')
    .attr('font-size', '12px');

  function draw() {
    clockGroup.selectAll('*').remove();
    arrowGroup.selectAll('*').remove();
    resultGroup.selectAll('*').remove();

    const roots = primitiveRoots(p);

    // Clock positions
    for (let i = 0; i < p; i++) {
      const angle = (i * 2 * Math.PI / p) - Math.PI / 2;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      const isRoot = roots.includes(i);

      // Tick mark
      const innerR = radius - 10;
      clockGroup.append('line')
        .attr('x1', cx + innerR * Math.cos(angle))
        .attr('y1', cy + innerR * Math.sin(angle))
        .attr('x2', x).attr('y2', y)
        .attr('stroke', isRoot ? '#ffd700' : 'rgba(78, 205, 196, 0.3)')
        .attr('stroke-width', 1);

      // Clickable dot
      clockGroup.append('circle')
        .attr('cx', x).attr('cy', y)
        .attr('r', 12)
        .attr('fill', i === selectedA ? '#4ECDC4' :
              i === selectedB ? '#FF6B6B' :
              isRoot ? 'rgba(255, 215, 0, 0.3)' : 'rgba(78, 205, 196, 0.15)')
        .attr('stroke', isRoot ? '#ffd700' : '#4ECDC4')
        .attr('stroke-width', 1)
        .style('cursor', 'pointer')
        .on('click', () => selectElement(i));

      // Label
      const labelR = radius + 22;
      clockGroup.append('text')
        .attr('x', cx + labelR * Math.cos(angle))
        .attr('y', cy + labelR * Math.sin(angle))
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', isRoot ? '#ffd700' : '#8892a4')
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-size', '11px')
        .attr('font-weight', isRoot ? '600' : '400')
        .text(i);
    }

    if (selectedA !== null && selectedB !== null) {
      drawOperation();
    } else if (selectedA !== null) {
      operationText.text(`${selectedA} ${mode === 'addition' ? '+' : '×'} ? (mod ${p})`);
      resultText.text('');
    } else {
      operationText.text('Select two elements');
      resultText.text('');
    }

    drawCayleyTable();
  }

  function selectElement(i) {
    if (selectedA === null) {
      selectedA = i;
    } else if (selectedB === null) {
      selectedB = i;
    } else {
      selectedA = i;
      selectedB = null;
    }
    draw();
  }

  function drawOperation() {
    const result = mode === 'addition'
      ? (selectedA + selectedB) % p
      : (selectedA * selectedB) % p;

    const op = mode === 'addition' ? '+' : '×';
    resultText.text(`= ${result}`);
    operationText.text(`${selectedA} ${op} ${selectedB} (mod ${p})`);

    // Highlight result on clock
    const angle = (result * 2 * Math.PI / p) - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);

    resultGroup.append('circle')
      .attr('cx', x).attr('cy', y)
      .attr('r', 16)
      .attr('fill', 'none')
      .attr('stroke', '#64ffda')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,2');

    // Draw arc showing "walk" for addition
    if (mode === 'addition' && selectedB > 0) {
      const startAngle = (selectedA * 2 * Math.PI / p) - Math.PI / 2;
      const endAngle = (result * 2 * Math.PI / p) - Math.PI / 2;
      const arcRadius = radius - 25;

      const path = d3.arc()
        .innerRadius(arcRadius - 2)
        .outerRadius(arcRadius + 2)
        .startAngle(startAngle + Math.PI / 2)
        .endAngle(endAngle + Math.PI / 2 + (endAngle <= startAngle ? 2 * Math.PI : 0));

      arrowGroup.append('path')
        .attr('d', path)
        .attr('transform', `translate(${cx},${cy})`)
        .attr('fill', 'rgba(100, 255, 218, 0.2)');
    }
  }

  function drawCayleyTable() {
    if (!tableContainer) return;

    const table = mode === 'addition' ? additionTable(p) : multiplicationTable(p);
    const tEl = d3.select(tableContainer);
    tEl.selectAll('*').remove();

    if (p > 19) {
      tEl.append('p').attr('class', 'text-secondary')
        .style('text-align', 'center').style('padding', '16px')
        .text(`Table too large for p = ${p}. Try p ≤ 19.`);
      return;
    }

    const grid = tEl.append('div').attr('class', 'cayley-table')
      .style('grid-template-columns', `repeat(${p + 1}, 1fr)`);

    // Header row: empty corner + column headers
    grid.append('div').attr('class', 'cayley-cell header')
      .text(mode === 'addition' ? '+' : '×');

    for (let j = 0; j < p; j++) {
      grid.append('div').attr('class', 'cayley-cell header').text(j);
    }

    // Data rows
    for (let i = 0; i < p; i++) {
      grid.append('div').attr('class', 'cayley-cell header').text(i);
      for (let j = 0; j < p; j++) {
        const val = table[i][j];
        const cell = grid.append('div')
          .attr('class', 'cayley-cell')
          .text(val)
          .style('cursor', 'pointer');

        // Color by value (heatmap)
        const hue = (val / p) * 170 + 160; // teal range
        cell.style('color', `hsl(${hue}, 60%, 60%)`);

        // Highlight on hover
        cell.on('mouseenter', () => {
          cell.classed('highlight', true);
        }).on('mouseleave', () => {
          cell.classed('highlight', false);
        }).on('click', () => {
          selectedA = i;
          selectedB = j;
          draw();
        });
      }
    }
  }

  function setP(newP) {
    p = newP;
    selectedA = null;
    selectedB = null;
    draw();
  }

  function setMode(newMode) {
    mode = newMode;
    selectedA = null;
    selectedB = null;
    draw();
  }

  draw();

  return { setP, setMode, draw };
}
