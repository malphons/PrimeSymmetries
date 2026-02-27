/**
 * Mathematical data for Cyclic Groups
 */

export const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

// Compute primitive roots for a prime p
export function primitiveRoots(p) {
  const roots = [];
  for (let g = 2; g < p; g++) {
    if (elementOrder(g, p) === p - 1) roots.push(g);
  }
  return roots;
}

// Order of element a in Z_p^*
export function elementOrder(a, p) {
  let current = a % p;
  for (let i = 1; i < p; i++) {
    if (current === 1) return i;
    current = (current * a) % p;
  }
  return p - 1;
}

// Generate the cyclic group Z_n under addition
export function additiveGroup(n) {
  return Array.from({ length: n }, (_, i) => i);
}

// Addition table
export function additionTable(n) {
  const table = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) {
      row.push((i + j) % n);
    }
    table.push(row);
  }
  return table;
}

// Multiplication table (for Z_p^*)
export function multiplicationTable(p) {
  const table = [];
  for (let i = 0; i < p; i++) {
    const row = [];
    for (let j = 0; j < p; j++) {
      row.push((i * j) % p);
    }
    table.push(row);
  }
  return table;
}

// Divisors of n
export function divisors(n) {
  const divs = [];
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) divs.push(i);
  }
  return divs;
}

// GCD
export function gcd(a, b) {
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

// Check if n is prime
export function isPrime(n) {
  if (n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

// Polygon vertices for Z_p
export function polygonVertices(p, cx, cy, radius) {
  return Array.from({ length: p }, (_, i) => {
    const angle = (i * 2 * Math.PI / p) - Math.PI / 2;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
      index: i,
      angle
    };
  });
}
