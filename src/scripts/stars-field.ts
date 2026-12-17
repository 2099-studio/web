/**
 * Aceternity shooting-stars + stars-background — vanilla port.
 * @see https://ui.aceternity.com/components/shooting-stars-and-stars-background
 */

type Star = {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  twinkleSpeed: number | null;
  baseOpacity: number;
};

type ShootingStar = {
  id: number;
  x: number;
  y: number;
  angle: number;
  scale: number;
  speed: number;
  distance: number;
};

type StarsFieldOptions = {
  starDensity: number;
  allStarsTwinkle: boolean;
  twinkleProbability: number;
  minTwinkleSpeed: number;
  maxTwinkleSpeed: number;
  minSpeed: number;
  maxSpeed: number;
  minDelay: number;
  maxDelay: number;
  starWidth: number;
  starHeight: number;
  starColor: string;
  trailColor: string;
};

const DEFAULT_OPTIONS: Omit<StarsFieldOptions, 'starColor' | 'trailColor'> = {
  starDensity: 0.00015,
  allStarsTwinkle: true,
  twinkleProbability: 0.7,
  minTwinkleSpeed: 0.5,
  maxTwinkleSpeed: 1,
  minSpeed: 10,
  maxSpeed: 30,
  minDelay: 4200,
  maxDelay: 8700,
  starWidth: 10,
  starHeight: 1,
};

function isLightTheme(): boolean {
  return document.documentElement.getAttribute('data-theme') === 'light';
}

function readThemeColors(host: HTMLElement): { starColor: string; trailColor: string } {
  const light = isLightTheme();
  return {
    starColor: light
      ? (host.dataset.starColorLight ?? '#09090b')
      : (host.dataset.starColorDark ?? '#2b5fff'),
    trailColor: light
      ? (host.dataset.trailColorLight ?? '#525252')
      : (host.dataset.trailColorDark ?? '#5c85ff'),
  };
}

function readOptions(host: HTMLElement): StarsFieldOptions {
  const colors = readThemeColors(host);
  const baseDensity = Number(host.dataset.starDensity) || DEFAULT_OPTIONS.starDensity;

  return {
    ...DEFAULT_OPTIONS,
    ...colors,
    starDensity: isLightTheme() ? baseDensity * 1.35 : baseDensity,
    minDelay: Number(host.dataset.minDelay) || DEFAULT_OPTIONS.minDelay,
    maxDelay: Number(host.dataset.maxDelay) || DEFAULT_OPTIONS.maxDelay,
  };
}

function starRadius(base: number): number {
  return isLightTheme() ? base * 1.15 : base;
}

function getSiteShell(host: HTMLElement): HTMLElement | null {
  return host.closest('.site-shell');
}

function measureField(host: HTMLElement): { width: number; height: number } {
  const shell = getSiteShell(host);
  const width = Math.max(shell?.clientWidth ?? window.innerWidth, 1);
  const height = Math.max(
    shell?.scrollHeight ?? host.offsetHeight,
    document.documentElement.scrollHeight,
    window.innerHeight,
    1,
  );
  return { width, height };
}

function syncHostSize(host: HTMLElement): { width: number; height: number } {
  const { width, height } = measureField(host);
  host.style.width = `${width}px`;
  host.style.height = `${height}px`;
  return { width, height };
}

function generateStars(width: number, height: number, options: StarsFieldOptions): Star[] {
  const area = width * height;
  const count = Math.floor(area * options.starDensity);
  return Array.from({ length: count }, () => {
    const shouldTwinkle = options.allStarsTwinkle || Math.random() < options.twinkleProbability;
    const baseOpacity = Math.random() * 0.5 + 0.5;
    const radius = Math.random() * 0.05 + 0.5;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: starRadius(radius),
      opacity: baseOpacity,
      baseOpacity,
      twinkleSpeed: shouldTwinkle
        ? options.minTwinkleSpeed + Math.random() * (options.maxTwinkleSpeed - options.minTwinkleSpeed)
        : null,
    };
  });
}

function randomStartPoint(width: number, height: number): { x: number; y: number; angle: number } {
  const side = Math.floor(Math.random() * 4);
  const offsetX = Math.random() * width;
  const offsetY = Math.random() * height;

  switch (side) {
    case 0:
      return { x: offsetX, y: 0, angle: 45 };
    case 1:
      return { x: width, y: offsetY, angle: 135 };
    case 2:
      return { x: offsetX, y: height, angle: 225 };
    default:
      return { x: 0, y: offsetY, angle: 315 };
  }
}

function applyShootingGradient(svg: SVGSVGElement, options: StarsFieldOptions): void {
  svg.querySelector('[data-shooting-trail-stop]')?.setAttribute('stop-color', options.trailColor);
  svg.querySelector('[data-shooting-star-stop]')?.setAttribute('stop-color', options.starColor);
}

function initStarsBackground(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  getOptions: () => StarsFieldOptions,
  prefersReduced: boolean,
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  // Stars live in page coordinates (sorted by y), but the canvas is only one
  // viewport tall and sticks to the top of the field. Each frame we draw just
  // the stars inside the visible band. A page-tall canvas (≈15k px, x2 on
  // retina) redrawn at 60fps was the main cause of jank.
  let stars: Star[] = [];
  let width = 0;
  let height = 0;
  let viewportH = 0;
  let hostTop = 0;
  let rafId = 0;
  let light = isLightTheme();

  const resize = () => {
    const size = syncHostSize(host);
    const sizeChanged = size.width !== width || Math.abs(size.height - height) > 1;
    width = size.width;
    height = size.height;
    viewportH = Math.max(Math.min(window.innerHeight, height), 1);
    hostTop = host.getBoundingClientRect().top + window.scrollY;
    light = isLightTheme();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextW = Math.round(width * dpr);
    const nextH = Math.round(viewportH * dpr);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    canvas.style.width = `${width}px`;
    canvas.style.height = `${viewportH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (sizeChanged || !stars.length) {
      stars = generateStars(width, height, getOptions()).sort((a, b) => a.y - b.y);
    }
  };

  const firstIndexAtOrBelow = (y: number) => {
    let lo = 0;
    let hi = stars.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (stars[mid].y < y) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  const paint = () => {
    ctx.clearRect(0, 0, width, viewportH);
    const offset = Math.min(Math.max(window.scrollY - hostTop, 0), Math.max(height - viewportH, 0));
    const bottom = offset + viewportH + 2;
    const now = Date.now() * 0.001;
    for (let i = firstIndexAtOrBelow(offset - 2); i < stars.length; i += 1) {
      const star = stars[i];
      if (star.y > bottom) break;
      if (!prefersReduced && star.twinkleSpeed !== null) {
        star.opacity = star.baseOpacity * (0.5 + Math.abs(Math.sin(now / star.twinkleSpeed) * 0.5));
      }
      ctx.beginPath();
      ctx.arc(star.x, star.y - offset, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = light
        ? `rgba(9, 9, 11, ${Math.min(star.opacity * 0.9, 1)})`
        : `rgba(255, 255, 255, ${star.opacity})`;
      ctx.fill();
    }
  };

  const loop = () => {
    paint();
    rafId = window.requestAnimationFrame(loop);
  };

  const onScroll = () => {
    if (prefersReduced) paint();
  };

  const refresh = () => {
    resize();
    paint();
  };

  refresh();
  if (!prefersReduced) rafId = window.requestAnimationFrame(loop);

  window.addEventListener('resize', refresh, { passive: true });
  window.addEventListener('load', refresh, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  const shell = getSiteShell(host);
  const ro = shell ? new ResizeObserver(refresh) : null;
  ro?.observe(shell!);

  return () => {
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', refresh);
    window.removeEventListener('load', refresh);
    window.removeEventListener('scroll', onScroll);
    ro?.disconnect();
  };
}

function initShootingStars(
  host: HTMLElement,
  svg: SVGSVGElement,
  getOptions: () => StarsFieldOptions,
): () => void {
  let width = 0;
  let height = 0;
  let star: ShootingStar | null = null;
  let rafId = 0;
  let spawnTimeout = 0;
  let options = getOptions();

  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('data-shooting-rect', 'true');
  rect.setAttribute('fill', 'url(#site-shooting-gradient)');
  rect.style.display = 'none';
  svg.appendChild(rect);

  const resize = () => {
    const size = syncHostSize(host);
    width = size.width;
    height = size.height;
    options = getOptions();
    applyShootingGradient(svg, options);
  };

  const renderStar = () => {
    if (!star) {
      rect.style.display = 'none';
      return;
    }
    const w = options.starWidth * star.scale;
    const h = options.starHeight;
    rect.setAttribute('x', String(star.x));
    rect.setAttribute('y', String(star.y));
    rect.setAttribute('width', String(w));
    rect.setAttribute('height', String(h));
    rect.setAttribute('transform', `rotate(${star.angle}, ${star.x + w / 2}, ${star.y + h / 2})`);
    rect.style.display = '';
  };

  const tick = () => {
    rafId = 0;
    if (!star) {
      renderStar();
      return;
    }
    const rad = (star.angle * Math.PI) / 180;
    star.x += star.speed * Math.cos(rad);
    star.y += star.speed * Math.sin(rad);
    star.distance += star.speed;
    star.scale = 1 + star.distance / 100;

    if (star.x < -20 || star.x > width + 20 || star.y < -20 || star.y > height + 20) {
      star = null;
    }
    renderStar();
    if (star) rafId = window.requestAnimationFrame(tick);
  };

  const spawn = () => {
    const start = randomStartPoint(width, height);
    options = getOptions();
    star = {
      id: Date.now(),
      x: start.x,
      y: start.y,
      angle: start.angle,
      scale: 1,
      speed: Math.random() * (options.maxSpeed - options.minSpeed) + options.minSpeed,
      distance: 0,
    };
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  };

  const scheduleSpawn = () => {
    window.clearTimeout(spawnTimeout);
    const delay = Math.random() * (options.maxDelay - options.minDelay) + options.minDelay;
    spawnTimeout = window.setTimeout(() => {
      if (!document.hidden) spawn();
      scheduleSpawn();
    }, delay);
  };

  resize();
  spawn();
  scheduleSpawn();

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('load', resize, { passive: true });

  const shell = getSiteShell(host);
  const ro = shell ? new ResizeObserver(resize) : null;
  ro?.observe(shell!);

  return () => {
    window.cancelAnimationFrame(rafId);
    window.clearTimeout(spawnTimeout);
    window.removeEventListener('resize', resize);
    window.removeEventListener('load', resize);
    ro?.disconnect();
    rect.remove();
  };
}

export function initStarsField(): () => void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hosts = document.querySelectorAll<HTMLElement>('[data-stars-field]');
  if (!hosts.length) return () => {};

  const cleanups: Array<() => void> = [];

  hosts.forEach((host) => {
    const canvas = host.querySelector<HTMLCanvasElement>('[data-stars-bg]');
    const svg = host.querySelector<SVGSVGElement>('[data-shooting-stars]');
    if (!canvas || !svg) return;

    const getOptions = () => readOptions(host);
    let bgCleanup = initStarsBackground(host, canvas, getOptions, prefersReduced);

    const onThemeChange = () => {
      bgCleanup();
      bgCleanup = initStarsBackground(host, canvas, getOptions, prefersReduced);
      applyShootingGradient(svg, getOptions());
    };

    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    cleanups.push(bgCleanup);
    cleanups.push(() => themeObserver.disconnect());

    if (!prefersReduced) {
      cleanups.push(initShootingStars(host, svg, getOptions));
    }
  });

  return () => cleanups.forEach((fn) => fn());
}
