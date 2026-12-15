import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

export interface MotionController {
  pauseScroll: () => void;
  resumeScroll: () => void;
  scrollToElement: (target: HTMLElement) => void;
  refresh: () => void;
  destroy: () => void;
}

let activeLenis: Lenis | null = null;

export function initMotion(): MotionController {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector<HTMLElement>('.site-header');

  const updateScrollChrome = () => {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
    document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 22);
    }
  };

  window.addEventListener('scroll', updateScrollChrome, { passive: true });
  updateScrollChrome();

  // Active nav link observer
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.desktop-nav .nav-link'));
  const trackedSections = navLinks
    .map((link) => link.getAttribute('href')?.replace(/^#/, ''))
    .filter((id): id is string => Boolean(id))
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => Boolean(el));

  let navObserver: IntersectionObserver | null = null;
  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    navObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const activeHref = `#${entry.target.id}`;
            for (const link of navLinks) {
              if (link.getAttribute('href') === activeHref) {
                link.setAttribute('aria-current', 'true');
              } else {
                link.removeAttribute('aria-current');
              }
            }
          }
        }
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );
    trackedSections.forEach((sec) => navObserver?.observe(sec));
  }

  const mm = gsap.matchMedia();

  mm.add(
    {
      reduceMotion: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 1025px) and (prefers-reduced-motion: no-preference)',
      mobile: '(max-width: 1024px) and (prefers-reduced-motion: no-preference)',
    },
    (context) => {
      const { reduceMotion, desktop } = context.conditions!;
      const obradorList = document.querySelector<HTMLElement>('.obrador-chapter-list');

      if (reduceMotion) {
        gsap.set('[data-curtain], [data-hero-plate], [data-split-hero]', {
          clearProps: 'all',
          opacity: 1,
          clipPath: 'none',
        });
        obradorList?.classList.remove('has-active-tracking');
        return;
      }

      // 1. Desktop smooth scroll with Lenis synced to ScrollTrigger
      let tickerCb: ((time: number) => void) | null = null;
      if (desktop && window.matchMedia('(pointer: fine)').matches) {
        activeLenis = new Lenis({
          duration: 1.05,
          smoothWheel: true,
          lerp: 0.1,
        });
        activeLenis.on('scroll', ScrollTrigger.update);
        activeLenis.on('scroll', updateScrollChrome);
        tickerCb = (time: number) => activeLenis?.raf(time * 1000);
        gsap.ticker.add(tickerCb);
        gsap.ticker.lagSmoothing(0);
      }

      // 2. Hero Masked SplitText + Photographic Curtain Reveal
      let splitInstance: SplitText | null = null;
      const heroTitle = document.querySelector<HTMLElement>('[data-split-hero]');
      const heroPlate = document.querySelector<HTMLElement>('[data-hero-plate]');
      const heroImg = heroPlate?.querySelector<HTMLImageElement>('img');

      const runHeroReveal = () => {
        if (heroTitle) {
          splitInstance = SplitText.create(heroTitle, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line-item',
          });
          gsap.from(splitInstance.lines, {
            yPercent: 106,
            duration: 0.85,
            stagger: 0.068,
            ease: 'power3.out',
            clearProps: 'transform',
          });
        }

        if (heroPlate) {
          gsap.fromTo(
            heroPlate,
            { clipPath: 'inset(8% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.94,
              ease: 'power3.out',
              clearProps: 'clipPath',
            }
          );
        }

        if (heroImg) {
          gsap.fromTo(
            heroImg,
            { scale: 1.07 },
            {
              scale: 1,
              duration: 1.12,
              ease: 'power2.out',
              clearProps: 'transform',
            }
          );
        }
      };

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(runHeroReveal);
      } else {
        runHeroReveal();
      }

      // 3. Scroll-linked photographic curtain reveals (visible at rest, clip-path & subtle zoom only)
      const curtainPlates = gsap.utils.toArray<HTMLElement>('[data-curtain]');
      curtainPlates.forEach((plate) => {
        const img = plate.querySelector<HTMLImageElement>('img');
        if (!img) return;

        gsap.fromTo(
          plate,
          { clipPath: 'inset(9% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.84,
            ease: 'power3.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: plate,
              start: 'top 86%',
              once: true,
            },
          }
        );

        gsap.fromTo(
          img,
          { scale: 1.06 },
          {
            scale: 1,
            duration: 1.02,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: plate,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // 4. Desktop Obrador Craft Chapter Sequence (#obrador)
      if (desktop && obradorList) {
        const chapters = Array.from(obradorList.querySelectorAll<HTMLElement>('[data-obrador-step]'));
        const frames = Array.from(document.querySelectorAll<HTMLElement>('[data-obrador-media]'));
        const progressFill = document.querySelector<HTMLElement>('[data-obrador-progress]');
        const stageCaption = document.querySelector<HTMLElement>('[data-obrador-caption]');
        const stageCounter = document.querySelector<HTMLElement>('[data-obrador-counter]');

        obradorList.classList.add('has-active-tracking');

        const activateChapter = (index: number) => {
          chapters.forEach((chapter, i) => {
            chapter.classList.toggle('is-active', i === index);
          });

          frames.forEach((frame, i) => {
            const active = i === index;
            if (active && !frame.classList.contains('is-active')) {
              const img = frame.querySelector('img');
              gsap.fromTo(
                frame,
                { clipPath: 'inset(7% 0% 0% 0%)' },
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.62, ease: 'power3.out' }
              );
              if (img) {
                gsap.fromTo(img, { scale: 1.05 }, { scale: 1, duration: 0.78, ease: 'power2.out' });
              }
            }
            frame.classList.toggle('is-active', active);
          });

          const activeChapter = chapters[index];
          if (progressFill) {
            progressFill.style.width = `${((index + 1) / chapters.length) * 100}%`;
          }
          if (stageCaption && activeChapter?.dataset.caption) {
            stageCaption.textContent = activeChapter.dataset.caption;
          }
          if (stageCounter) {
            stageCounter.textContent = `0${index + 1} / 0${chapters.length}`;
          }
        };

        activateChapter(0);

        chapters.forEach((chapter, index) => {
          ScrollTrigger.create({
            trigger: chapter,
            start: 'top 58%',
            end: 'bottom 42%',
            onEnter: () => activateChapter(index),
            onEnterBack: () => activateChapter(index),
          });
        });
      }

      return () => {
        splitInstance?.revert();
        if (tickerCb) {
          gsap.ticker.remove(tickerCb);
        }
        if (activeLenis) {
          activeLenis.destroy();
          activeLenis = null;
        }
      };
    }
  );

  return {
    pauseScroll() {
      activeLenis?.stop();
    },
    resumeScroll() {
      activeLenis?.start();
    },
    scrollToElement(target: HTMLElement) {
      if (activeLenis && !prefersReduced) {
        activeLenis.scrollTo(target, { offset: -86, duration: 0.95 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    },
    refresh() {
      ScrollTrigger.refresh();
    },
    destroy() {
      window.removeEventListener('scroll', updateScrollChrome);
      navObserver?.disconnect();
      mm.revert();
    },
  };
}

export { gsap, Flip, ScrollTrigger };
