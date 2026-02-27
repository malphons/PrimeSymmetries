/**
 * Visualization 3: Subgroup Lattice
 * For Z_p (trivial lattice) and Z_n (divisor lattice)
 */
import { divisors, isPrime } from '../data.js';

export function createSubgroupLattice(container, initialN = 12) {
  let n = initialN;

  const width = 500;
  const height = 400;

  const svg = d3.select(container)
    .append('svg')
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('width', '100%')
    .attr('style', 'max-width: 500px');

  const linkGroup = svg.append('g');
  const nodeGroup = svg.append('g');

  // Info
  const titleText = svg.append('text')
    .attr('x', width / 2).attr('y', 25)
    .attr('text-anchor', 'middle')
    .attr('fill', '#4ECDC4')
    .attr('font-family', 'JetBrains Mono, monospace')
    .attr('font-size', '14px');

  function draw() {
    linkGroup.selectAll('*').remove();
    nodeGroup.selectAll('*').remove();

    const divs = divisors(n);
    titleText.text(`Subgroup lattice of Z${subscript(n)}`);

    if (isPrime(n)) {
      drawTrivialLattice();
    } else {
      drawDivisorLattice(divs);
    }
  }

  function subscript(num) {
    const sub = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
    return String(num).split('').map(c => sub[c] || c).join('');
  }

  function drawTrivialLattice() {
    // Just {e} and Z_p
    const topY = 80, botY = height - 60;
    const cx = width / 2;

    // Z_p node (top)
    nodeGroup.append('circle')
      .attr('cx', cx).attr('cy', topY)
      .attr('r', 20)
      .attr('fill', 'rgba(78, 205, 196, 0.2)')
      .attr('stroke', '#4ECDC4')
      .attr('stroke-width', 2);

    nodeGroup.append('text')
      .attr('x', cx).attr('y', topY)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#4ECDC4')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '12px')
      .text(`Z${subscript(n)}`);

    // {e} node (bottom)
    nodeGroup.append('circle')
      .attr('cx', cx).attr('cy', botY)
      .attr('r', 20)
      .attr('fill', 'rgba(78, 205, 196, 0.2)')
      .attr('stroke', '#4ECDC4')
      .attr('stroke-width', 2);

    nodeGroup.append('text')
      .attr('x', cx).attr('y', botY)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#4ECDC4')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '12px')
      .text('{e}');

    // Edge
    linkGroup.append('line')
      .attr('x1', cx).attr('y1', topY + 20)
      .attr('x2', cx).attr('y2', botY - 20)
      .attr('stroke', 'rgba(78, 205, 196, 0.3)')
      .attr('stroke-width', 1.5);

    // Note
    nodeGroup.append('text')
      .attr('x', cx).attr('y', (topY + botY) / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', '#8892a4')
      .attr('font-size', '12px')
      .text(`${n} is prime → simple group`);
  }

  function drawDivisorLattice(divs) {
    // Layout: divisors arranged by "height" (number of prime factors)
    // Bottom: 1, Top: n
    // Layers by "level" = number of prime factors with multiplicity

    function level(d) {
      let l = 0, tmp = d;
      for (let i = 2; i <= tmp; i++) {
        while (tmp % i === 0) { l++; tmp /= i; }
      }
      return l;
    }

    const maxLevel = level(n);
    const levels = {};
    divs.forEach(d => {
      const l = level(d);
      if (!levels[l]) levels[l] = [];
      levels[l].push(d);
    });

    const padding = { top: 60, bottom: 40, left: 50, right: 50 };
    const usableH = height - padding.top - padding.bottom;
    const levelKeys = Object.keys(levels).map(Number).sort((a, b) => a - b);

    // Position nodes
    const nodePositions = {};
    levelKeys.forEach(l => {
      const nodesInLevel = levels[l];
      const y = padding.top + (1 - l / maxLevel) * usableH;
      const spacing = (width - padding.left - padding.right) / (nodesInLevel.length + 1);
      nodesInLevel.forEach((d, i) => {
        nodePositions[d] = {
          x: padding.left + spacing * (i + 1),
          y,
          divisor: d
        };
      });
    });

    // Draw edges (d1 divides d2, and d2/d1 is prime)
    divs.forEach(d1 => {
      divs.forEach(d2 => {
        if (d2 > d1 && d2 % d1 === 0 && isPrime(d2 / d1)) {
          const p1 = nodePositions[d1];
          const p2 = nodePositions[d2];
          linkGroup.append('line')
            .attr('x1', p2.x).attr('y1', p2.y + 14)
            .attr('x2', p1.x).attr('y2', p1.y - 14)
            .attr('stroke', 'rgba(78, 205, 196, 0.2)')
            .attr('stroke-width', 1.5);
        }
      });
    });

    // Draw nodes
    divs.forEach(d => {
      const pos = nodePositions[d];
      const isTop = d === n;
      const isBot = d === 1;

      const g = nodeGroup.append('g')
        .attr('class', 'lattice-node')
        .attr('transform', `translate(${pos.x},${pos.y})`);

      g.append('circle')
        .attr('r', 14)
        .attr('fill', (isTop || isBot) ? 'rgba(78, 205, 196, 0.2)' : 'rgba(78, 205, 196, 0.1)')
        .attr('stroke', '#4ECDC4')
        .attr('stroke-width', (isTop || isBot) ? 2 : 1);

      g.append('text')
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', '#4ECDC4')
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-size', d >= 100 ? '8px' : '10px')
        .text(d);

      // Label as subgroup
      if (isTop) {
        g.append('text')
          .attr('y', -22)
          .attr('text-anchor', 'middle')
          .attr('fill', '#8892a4')
          .attr('font-size', '10px')
          .text(`Z${subscript(n)}`);
      } else if (isBot) {
        g.append('text')
          .attr('y', 22)
          .attr('text-anchor', 'middle')
          .attr('fill', '#8892a4')
          .attr('font-size', '10px')
          .text('{e}');
      }
    });
  }

  function setN(newN) {
    n = newN;
    draw();
  }

  draw();

  return { setN };
}
