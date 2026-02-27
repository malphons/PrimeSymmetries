/**
 * Zoo Navigation - Breadcrumb back to gallery
 */
export function initZooNav(familyName, familyColor) {
  const nav = document.createElement('nav');
  nav.className = 'zoo-nav';
  nav.innerHTML = `
    <a href="https://malphons.github.io/FiniteGroupZoo" class="zoo-nav-home" title="Back to Gallery">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${familyColor}" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2 C12 2 6 8 6 12 C6 16 12 22 12 22 C12 22 18 16 18 12 C18 8 12 2 12 2Z"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
      </svg>
      <span>Zoo</span>
    </a>
    <span class="zoo-nav-sep">/</span>
    <span class="zoo-nav-family" style="color: ${familyColor}">${familyName}</span>
  `;

  const style = document.createElement('style');
  style.textContent = `
    .zoo-nav {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      background: rgba(10, 14, 23, 0.95);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid rgba(255,255,255,0.06);
      z-index: 9999;
      font-family: var(--font-sans, 'Inter', system-ui, sans-serif);
      font-size: 0.875rem;
    }
    .zoo-nav-home {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--text-secondary, #8892a4);
      text-decoration: none;
      transition: color 0.2s;
    }
    .zoo-nav-home:hover {
      color: var(--text-accent, #64ffda);
    }
    .zoo-nav-home:hover svg {
      stroke: var(--text-accent, #64ffda);
    }
    .zoo-nav-sep {
      color: var(--text-dim, #4a5568);
    }
    .zoo-nav-family {
      font-weight: 600;
    }
    body {
      padding-top: 48px;
    }
  `;

  document.head.appendChild(style);
  document.body.prepend(nav);
}
