import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { refreshCanvasText } from './canvas-text';

/**
 * Hero motion:
 * - Title words rise out of a mask, one after another.
 * - The four image cards fly in from the sides with a little spin, float
 *   gently in place, and drift at different speeds while the hero scrolls away.
 * - The 2099.studio marquee speeds up with scroll velocity.
 *
 * Cards move through CSS variables (--hc-x, --hc-y, --hc-r, --hc-fy, --hc-fr) that feed the
 * independent `translate` / `rotate` properties, so the card's own
 * rotation and hover transform stay untouched.
 */

const CARD_MOTION: Record<string, { fromX: string; fromR: number; drift: number }> = {
  portrait: { fromX: '-60vw', fromR: -24, drift: -70 },
  still: { fromX: '60vw', fromR: 22, drift: -55 },
  aura: { fromX: '-70vw', fromR: -18, drift: -22 },
  core: { fromX: '70vw', fromR: 16, drift: -32 },
};

function splitTitleWords(title: HTMLElement): HTMLElement[] {
  const animated: HTMLElement[] = [];

  title.querySelectorAll<HTMLElement>('.hero__title-line').forEach((line) => {
    Array.from(line.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        // Highlighted word (sparkles + canvas): animate as a whole, unmasked,
        // so its sparkles are not clipped.
        animated.push(node as HTMLElement);
        return;
      }

      if (node.nodeType !== Node.TEXT_NODE) return;
      const text = node.textContent ?? '';
      if (!text.trim()) return;

      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (!part.trim()) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        const mask = document.createElement('span');
        mask.className = 'hero-word-mask';
        const word = document.createElement('span');
        word.className = 'hero-word';
        word.textContent = part;
        mask.appendChild(word);
        frag.appendChild(mask);
        animated.push(word);
      });
      node.parentNode?.replaceChild(frag, node);
    });
  });

  return animated;
}

export function initHeroMotion(): void {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  const title = hero.querySelector<HTMLElement>('.hero__title');
  if (title) {
    const words = splitTitleWords(title);
    gsap.from(words, {
      yPercent: 110,
      opacity: 0,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.07,
      delay: 0.15,
      onComplete: refreshCanvasText,
    });
  }

  const cards = gsap.utils.toArray<HTMLElement>(hero.querySelectorAll('.hero-card'));
  cards.forEach((card, i) => {
    const key = Object.keys(CARD_MOTION).find((k) => card.classList.contains(`hero-card--${k}`));
    const motion = key ? CARD_MOTION[key] : undefined;
    if (!motion) return;

    gsap.fromTo(
      card,
      { '--hc-x': motion.fromX, '--hc-r': `${motion.fromR}deg`, opacity: 0 },
      {
        '--hc-x': '0vw',
        '--hc-r': '0deg',
        opacity: 1,
        duration: 1.5,
        ease: 'expo.out',
        delay: 0.25 + i * 0.12,
      },
    );

    // Idle float: a slow bob and sway, each card on its own rhythm.
    gsap.fromTo(
      card,
      { '--hc-fy': '0px', '--hc-fr': '0deg' },
      {
        '--hc-fy': `${i % 2 ? 10 : -12}px`,
        '--hc-fr': `${i % 2 ? -1.6 : 1.4}deg`,
        duration: 3.2 + i * 0.55,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 1.2 + i * 0.3,
      },
    );

    gsap.fromTo(
      card,
      { '--hc-y': '0%' },
      {
        '--hc-y': `${motion.drift}%`,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
  });

  const copy = hero.querySelector<HTMLElement>('.hero__inner');
  if (copy) {
    gsap.to(copy, {
      yPercent: 18,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  const track = hero.querySelector<HTMLElement>('.hero__marquee-track');
  const marqueeAnim = track?.getAnimations?.()[0];
  if (track && marqueeAnim) {
    const state = { rate: 1 };
    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        const boost = Math.min(4, Math.abs(self.getVelocity()) / 600);
        gsap.to(state, {
          rate: 1 + boost,
          duration: 0.2,
          overwrite: true,
          onUpdate: () => {
            marqueeAnim.playbackRate = state.rate;
          },
          onComplete: () => {
            gsap.to(state, {
              rate: 1,
              duration: 0.8,
              ease: 'power2.out',
              onUpdate: () => {
                marqueeAnim.playbackRate = state.rate;
              },
            });
          },
        });
      },
    });
  }
}
