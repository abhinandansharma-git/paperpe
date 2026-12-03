import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  forceDark?: boolean;
  subtitle?: string;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { img: 'h-8 w-8', px: 32, text: 'text-lg' },
  md: { img: 'h-9 w-9', px: 36, text: 'text-[19px]' },
  lg: { img: 'h-10 w-10', px: 40, text: 'text-xl' },
} as const;

export default function BrandLogo({
  size = 'md',
  forceDark = false,
  subtitle,
  showWordmark = true,
  className = '',
}: BrandLogoProps) {
  const s = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {forceDark ? (
        <img
          src="/brand/logo-mark-dark.png"
          alt="PaperPe logo"
          width={s.px}
          height={s.px}
          className={`${s.img} shrink-0 object-contain transition-transform duration-200 group-hover:scale-105`}
        />
      ) : (
        <>
          <img
            src="/brand/logo-mark.png"
            alt="PaperPe logo"
            width={s.px}
            height={s.px}
            className={`${s.img} shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 dark:hidden`}
          />
          <img
            src="/brand/logo-mark-dark.png"
            alt="PaperPe logo"
            width={s.px}
            height={s.px}
            className={`${s.img} hidden shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 dark:block`}
          />
        </>
      )}

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`${s.text} font-semibold tracking-[-0.03em] ${
              forceDark ? 'text-white' : 'text-[#0d0f0d] dark:text-white'
            }`}
          >
            PaperPe
          </span>
          {subtitle && (
            <span
              className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                forceDark ? 'text-neutral-400' : 'text-[#5a6158] dark:text-[#a3a9a1]'
              }`}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
