/**
 * Visualization 1: Regular Polygon Rotations
 * Shows Z_p as rotations of a regular p-gon
 */
import { polygonVertices } from '../data.js';

export function createPolygonRotation(container, initialP = 7) {
  let p = initialP;
  let currentRotation = 0;
  let animating = false;
  let animationId = null;

  const width = 500;
  const height = 400;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 140;

  const svg = d3.select(container)
    .append('svg')
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('width', '100%')
    .attr('style', 'max-width: 500px');

  // Background circle
  svg.append('circle')
    .attr('cx', cx).attr('cy', cy).attr('r', radius + 10)
    .attr('fill', 'none')
    .attr('stroke', 'rgba(78, 205, 196, 0.1)')
    .attr('stroke-width', 1);

  // Main group (rotates)
  const mainGroup = svg.append('g');

  // Info text
  const infoText = svg.append('text')
    .attr('x', cx).attr('y', cy)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'middle')
    .attr('fill', '#4ECDC4')
    .attr('font-family', 'JetBrains Mono, monospace')
    .attr('font-size', '16px');

  // Status text
  const statusText = svg.append('text')
    .attr('x', cx).attr('y', cy + 25)
    .attr('text-anchor', 'middle')
    .attr('fill', '#8892a4')
    .attr('font-family', 'JetBrains Mono, monospace')
    .attr('font-size', '12px');

  function draw() {
    mainGroup.selectAll('*').remove();
    const vertices = polygonVertices(p, cx, cy, radius);

    // Edges
    mainGroup.selectAll('.edge')
      .data(vertices)
      .join('line')
      .attr('class', 'edge')
      .attr('x1', (d, i) => d.x)
      .attr('y1', (d, i) => d.y)
      .attr('x2', (d, i) => vertices[(i + 1) % p].x)
      .attr('y2', (d, i) => vertices[(i + 1) % p].y)
      .attr('stroke', '#4ECDC4')
      .attr('stroke-opacity', 0.3)
      .attr('stroke-width', 1.5);

    // Vertex circles
    mainGroup.selectAll('.vertex')
      .data(vertices)
      .join('circle')
      .attr('class', 'vertex')
      .attr('cx', d => d.x)
      .attr('cy', d => d.y)
      .attr('r', 8)
      .attr('fill', (d, i) => i === 0 ? '#4ECDC4' : 'rgba(78, 205, 196, 0.3)')
      .attr('stroke', '#4ECDC4')
      .attr('stroke-width', 1.5)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        applyRotation(d.index);
      });

    // Labels
    const labelRadius = radius + 25;
    mainGroup.selectAll('.label')
      .data(vertices)
      .join('text')
      .attr('class', 'label')
      .attr('x', (d, i) => {
        const angle = (i * 2 * Math.PI / p) - Math.PI / 2;
        return cx + labelRadius * Math.cos(angle);
      })
      .attr('y', (d, i) => {
        const angle = (i * 2 * Math.PI / p) - Math.PI / 2;
        return cy + labelRadius * Math.sin(angle);
      })
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#8892a4')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '12px')
      .text((d, i) => i);

    updateInfo();
  }

  function updateInfo() {
    if (currentRotation === 0) {
      infoText.text('e (identity)');
      statusText.text('Click a vertex to rotate');
    } else {
      infoText.text(`r${superscript(currentRotation)}`);
      statusText.text(`rotation by ${currentRotation} × 2π/${p}`);
    }
  }

  function superscript(n) {
    const sup = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(n).split('').map(c => sup[c] || c).join('');
  }

  function applyRotation(k) {
    if (animating) return;
    animating = true;

    const targetRotation = (currentRotation + k) % p;
    const angleStep = k * (360 / p);

    mainGroup.transition()
      .duration(600)
      .ease(d3.easeCubicInOut)
      .attrTween('transform', () => {
        const startAngle = currentRotation * (360 / p);
        const endAngle = startAngle + angleStep;
        return d3.interpolateString(
          `rotate(${startAngle}, ${cx}, ${cy})`,
          `rotate(${endAngle}, ${cx}, ${cy})`
        );
      })
      .on('end', () => {
        currentRotation = targetRotation;
        // Reset transform and redraw at new position
        mainGroup.attr('transform', null);
        draw();
        animating = false;
      });

    // Immediately update info
    currentRotation = targetRotation;
    updateInfo();
  }

  function stepForward() {
    applyRotation(1);
  }

  function reset() {
    currentRotation = 0;
    mainGroup.attr('transform', null);
    draw();
  }

  function setP(newP) {
    p = newP;
    currentRotation = 0;
    mainGroup.attr('transform', null);
    draw();
  }

  draw();

  return { setP, stepForward, reset, applyRotation };
}
