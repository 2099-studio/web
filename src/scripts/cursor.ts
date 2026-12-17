/**
 * Figma-style multiplayer cursor: arrow + name tag that eases toward the pointer.
 * Reference: Cursor Lab "Figma Cursor" (cursor-lab-ui.vercel.app).
 */
const FIGMA_CURSOR = {
  fill: '#ffffff',
  name: 'you',
  arrowSize: 22, // px
  cornerRadius: 1.75, // stroke-width = radius * 2
  follow: 0.34, // easing factor per frame (1 = no lag)
  showNameTag: true,
};

const SVG_NS = 'http://www.w3.org/2000/svg';
// Arrow tip sits at (5, 2) in the 24x24 viewBox; shift so the tip is the hotspot.
const TIP_X = (5 / 24) * FIGMA_CURSOR.arrowSize;
const TIP_Y = (2 / 24) * FIGMA_CURSOR.arrowSize;

let rootEl: HTMLElement | null = null;
let targetX = 0;
let targetY = 0;
let x = 0;
let y = 0;
let visible = true;
let rafId = 0;

function render(): void {
  if (!rootEl) return;
  rootEl.style.transform = `translate3d(${x - TIP_X}px, ${y - TIP_Y}px, 0)`;
}

function loop(): void {
  x += (targetX - x) * FIGMA_CURSOR.follow;
  y += (targetY - y) * FIGMA_CURSOR.follow;
  render();

  // Stop the loop once settled so idle pages don't burn frames.
  if (Math.abs(targetX - x) < 0.1 && Math.abs(targetY - y) < 0.1) {
    x = targetX;
    y = targetY;
    render();
    rafId = 0;
    return;
  }
  rafId = requestAnimationFrame(loop);
}

function start(): void {
  if (!rafId) rafId = requestAnimationFrame(loop);
}

function setVisible(next: boolean): void {
  if (visible === next || !rootEl) return;
  visible = next;
  rootEl.style.opacity = next ? '1' : '0';
}

function buildCursor(): HTMLElement {
  const root = document.createElement('div');
  root.className = 'cursor-root fig-cursor';
  root.setAttribute('aria-hidden', 'true');

  const svg = document.createElementNS(SVG_NS, 'svg');
  const size = String(FIGMA_CURSOR.arrowSize);
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('viewBox', '0 0 24 24');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M5 2l14 7-6 1.7L11 18z');
  path.setAttribute('fill', FIGMA_CURSOR.fill);
  path.setAttribute('stroke', FIGMA_CURSOR.fill);
  path.setAttribute('stroke-width', String(FIGMA_CURSOR.cornerRadius * 2));
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('stroke-linecap', 'round');
  svg.append(path);
  root.append(svg);

  if (FIGMA_CURSOR.showNameTag) {
    const tag = document.createElement('span');
    tag.className = 'fig-cursor__tag';
    tag.style.background = FIGMA_CURSOR.fill;
    tag.textContent = FIGMA_CURSOR.name;
    root.append(tag);
  }

  return root;
}

export function initCursor(): void {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  rootEl = buildCursor();
  document.body.append(rootEl);
  document.body.classList.add('has-custom-cursor');

  targetX = x = window.innerWidth / 2;
  targetY = y = window.innerHeight / 2;
  render();

  window.addEventListener(
    'pointermove',
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      setVisible(true);
      start();
    },
    { passive: true },
  );

  document.documentElement.addEventListener('pointerleave', () => setVisible(false), {
    passive: true,
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setVisible(false);
  });
}
