import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PostKaroMark } from './PostKaroLogo';

const BRAND_LEFT = 'Post'.split('');
const BRAND_RIGHT = 'Karo'.split('');

export const IntroSplash = ({ onComplete }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const timer = setTimeout(() => onComplete?.(), 150);
      return () => clearTimeout(timer);
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => onComplete?.(),
      });

      tl.from('.intro-logo', {
        scale: 0.78,
        opacity: 0,
        duration: 0.35,
        ease: 'power3.out',
      })
        .from(
          '.intro-char',
          {
            y: 26,
            opacity: 0,
            stagger: 0.04,
            duration: 0.42,
            ease: 'power3.out',
          },
          '-=0.15'
        )
        .from(
          '.intro-sub',
          {
            y: 10,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.out',
          },
          '-=0.18'
        )
        .fromTo(
          '.intro-progress',
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.5,
            ease: 'power2.inOut',
          },
          '-=0.2'
        )
        .to(containerRef.current, {
          opacity: 0,
          y: -8,
          duration: 0.32,
          ease: 'power2.inOut',
          delay: 0.12,
        });
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      aria-label="Loading PostKaro"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F6F5EF] dark:bg-[#171A22] px-6 select-none"
    >
      <div className="flex flex-col items-center text-center space-y-5">
        <div className="intro-logo">
          <PostKaroMark className="w-14 h-14 shadow-surface-md" />
        </div>

        <div className="flex items-center overflow-hidden py-1">
          <div className="flex items-center">
            {BRAND_LEFT.map((char, idx) => (
              <span
                key={`l-${idx}`}
                className="intro-char inline-block font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202725] dark:text-[#F4F6F8]"
              >
                {char}
              </span>
            ))}
          </div>

          <div className="flex items-center">
            {BRAND_RIGHT.map((char, idx) => (
              <span
                key={`r-${idx}`}
                className="intro-char inline-block font-display text-3xl sm:text-4xl font-extrabold tracking-tight bg-postkaro-gradient bg-clip-text text-transparent dark:text-[#D5F36A] dark:bg-none"
              >
                {char}
              </span>
            ))}
          </div>
        </div>

        <p className="intro-sub text-xs sm:text-sm font-medium tracking-wide text-[#65736D] dark:text-[#A6B0BE]">
          Create. Schedule. Publish.
        </p>

        <div className="w-44 h-1 rounded-full bg-[#E5E8DE] dark:bg-[#242B38] overflow-hidden">
          <div className="intro-progress h-full w-full origin-left bg-postkaro-gradient rounded-full" />
        </div>
      </div>
    </div>
  );
};
