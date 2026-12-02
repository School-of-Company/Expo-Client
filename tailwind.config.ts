import animate from 'tailwindcss-animate';
import type { Config } from 'tailwindcss';

/**
 * 디자인 시스템 토큰 Tailwind 설정 (docs/design-system.md).
 * 색은 CSS 변수(src/shared/styles/globals.css)로 정의하고 여기서는 역할별로만 연결한다.
 *
 * 지금은 화면을 디자인 시스템으로 옮기는 중이라 DS_THEME 를 Tailwind 기본값과 예전 토큰(LEGACY) 위에 더한다.
 * 화면을 모두 옮기면 LEGACY 를 지우고 theme 를 DS_THEME 로 덮어써서 디자인 시스템 밖의 값을 막는다.
 */

const px = (values: number[]) =>
  Object.fromEntries(values.map((value) => [String(value), `${value}px`]));

const v = (name: string) => `var(--ds-${name})`;

/** Spacing 토큰 + 컴포넌트 토큰(Modal 좌우 28): padding · margin · gap · space 에만 쓴다 */
const SPACING = [
  0, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80,
];

/** 크기(width · height · inset 등)는 2px 단위 값을 허용한다 */
const SIZE = Array.from({ length: 51 }, (_, index) => index * 2);

const BASE_COLORS = {
  transparent: 'transparent',
  current: 'currentColor',
  inherit: 'inherit',
};

const ACCENTS = ['lime', 'cyan', 'light-blue', 'violet', 'purple', 'pink'];

/** Foreground: 글자 · 아이콘 */
const foreground = {
  ...BASE_COLORS,
  neutral: {
    primary: v('foreground-neutral-primary'),
    secondary: v('foreground-neutral-secondary'),
    tertiary: v('foreground-neutral-tertiary'),
    quaternary: v('foreground-neutral-quaternary'),
    strong: v('foreground-neutral-strong'),
    inverse: v('foreground-neutral-inverse'),
  },
  disable: v('foreground-disable-primary'),
  inactive: v('foreground-inactive-primary'),
  brand: {
    DEFAULT: v('foreground-brand-primary'),
    inverse: v('foreground-brand-inverse'),
  },
  positive: v('foreground-positive-primary'),
  cautionary: v('foreground-cautionary-primary'),
  negative: {
    DEFAULT: v('foreground-negative-primary'),
    strong: v('foreground-negative-strong'),
  },
  accent: Object.fromEntries(
    ACCENTS.map((name) => [name, v(`foreground-accent-${name}`)]),
  ),
  static: { white: v('static-white'), black: v('static-black') },
};

/** Background · Surface: 면 */
const surface = {
  ...BASE_COLORS,
  background: {
    primary: v('background-neutral-primary'),
    secondary: v('background-neutral-secondary'),
  },
  neutral: {
    primary: v('surface-neutral-primary'),
    secondary: v('surface-neutral-secondary'),
    tertiary: v('surface-neutral-tertiary'),
    strong: v('surface-neutral-strong'),
    inverse: v('surface-neutral-inverse'),
  },
  brand: {
    DEFAULT: v('surface-brand-primary'),
    strong: v('surface-brand-strong'),
    heavy: v('surface-brand-heavy'),
    subtle: v('surface-brand-subtle'),
  },
  elevated: {
    primary: v('surface-elevated-primary'),
    secondary: v('surface-elevated-secondary'),
  },
  disable: v('surface-disable-primary'),
  positive: v('surface-positive-primary'),
  cautionary: v('surface-cautionary-primary'),
  negative: {
    DEFAULT: v('surface-negative-primary'),
    strong: v('surface-negative-strong'),
    /** 삭제 버튼처럼 꽉 찬 오류색이 필요할 때 (Foreground/Negative 값) */
    solid: v('foreground-negative-primary'),
  },
  accent: Object.fromEntries(
    ACCENTS.flatMap((name) => [
      [name, v(`surface-accent-${name}`)],
      [`${name}-opaque`, v(`surface-accent-${name}-opaque`)],
    ]),
  ),
  dimmer: v('effect-dimmer-primary'),
  effect: {
    'transparent-primary': v('effect-transparent-primary'),
    'transparent-secondary': v('effect-transparent-secondary'),
  },
  static: { white: v('static-white'), black: v('static-black') },
};

/** Line: 선 · 테두리 */
const line = {
  ...BASE_COLORS,
  DEFAULT: v('line-neutral-primary'),
  neutral: {
    primary: v('line-neutral-primary'),
    secondary: v('line-neutral-secondary'),
    tertiary: v('line-neutral-tertiary'),
    'primary-opaque': v('line-neutral-primary-opaque'),
    'secondary-opaque': v('line-neutral-secondary-opaque'),
    'tertiary-opaque': v('line-neutral-tertiary-opaque'),
  },
  brand: {
    /** 선택된 요소의 꽉 찬 브랜드 테두리 (Surface/Brand/Primary 값) */
    DEFAULT: v('surface-brand-primary'),
    primary: v('line-brand-primary'),
    strong: v('line-brand-strong'),
    focus: v('line-brand-focus'),
  },
  positive: v('line-positive-primary'),
  cautionary: v('line-cautionary-primary'),
  negative: {
    DEFAULT: v('line-negative-primary'),
    strong: v('line-negative-strong'),
    focus: v('line-negative-focus'),
  },
  accent: Object.fromEntries(
    ACCENTS.map((name) => [name, v(`line-accent-${name}`)]),
  ),
  static: { white: v('static-white') },
};

/** [크기, 행간, 자간] */
const typography = (size: number, lineHeight: number, letterSpacing: string) =>
  [`${size}px`, { lineHeight: `${lineHeight}px`, letterSpacing }] as [
    string,
    { lineHeight: string; letterSpacing: string },
  ];

const DS_THEME = {
  colors: BASE_COLORS,
  textColor: foreground,
  placeholderColor: foreground,
  fill: { none: 'none', ...foreground },
  stroke: { none: 'none', ...foreground },
  caretColor: foreground,
  accentColor: { auto: 'auto', ...foreground },
  textDecorationColor: foreground,
  backgroundColor: surface,
  gradientColorStops: surface,
  borderColor: line,
  divideColor: line,
  outlineColor: line,
  ringColor: line,
  ringOffsetColor: BASE_COLORS,
  boxShadowColor: BASE_COLORS,

  fontFamily: {
    Pretendard: ['Pretendard'],
    mono: [
      'ui-monospace',
      'SFMono-Regular',
      'Menlo',
      'Monaco',
      'Consolas',
      'monospace',
    ],
  },
  fontSize: {
    display1: typography(56, 72, '-0.0319em'),
    display2: typography(40, 52, '-0.0282em'),
    display3: typography(36, 48, '-0.027em'),
    title1: typography(32, 44, '-0.0253em'),
    title2: typography(28, 38, '-0.0236em'),
    title3: typography(24, 32, '-0.023em'),
    heading1: typography(22, 30, '-0.0194em'),
    heading2: typography(20, 28, '-0.012em'),
    headline1: typography(18, 26, '-0.002em'),
    headline2: typography(17, 24, '0em'),
    body1: typography(16, 24, '0.0057em'),
    'body1-reading': typography(16, 26, '0.0057em'),
    body2: typography(15, 22, '0.0096em'),
    'body2-reading': typography(15, 24, '0.0096em'),
    label1: typography(14, 20, '0.0145em'),
    'label1-reading': typography(14, 22, '0.0145em'),
    label2: typography(13, 18, '0.0194em'),
    caption1: typography(12, 16, '0.0252em'),
    caption2: typography(11, 14, '0.0311em'),
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    bold: '600',
  },
  lineHeight: { none: '1' },
  letterSpacing: {},

  spacing: { px: '1px', ...px(SIZE) },
  padding: px(SPACING),
  margin: { auto: 'auto', ...px(SPACING) },
  gap: px(SPACING),
  space: px(SPACING),

  borderRadius: {
    none: '0',
    ...px([4, 8, 10, 12, 14, 16, 20, 24, 28, 32]),
    full: '9999px',
  },
  borderWidth: {
    DEFAULT: '1px',
    0: '0',
    1: '1px',
    2: '2px',
  },
  boxShadow: {
    none: 'none',
    xsmall: '0 1px 2px -1px rgba(23, 23, 23, 0.1)',
    small:
      '0 4px 6px -1px rgba(23, 23, 23, 0.06), 0 2px 4px -2px rgba(23, 23, 23, 0.06)',
    medium:
      '0 10px 15px -3px rgba(23, 23, 23, 0.07), 0 4px 6px -2px rgba(23, 23, 23, 0.07)',
    large:
      '0 16px 24px -6px rgba(23, 23, 23, 0.08), 0 6px 10px -4px rgba(23, 23, 23, 0.08)',
    xlarge:
      '0 24px 38px -10px rgba(23, 23, 23, 0.12), 0 10px 15px -5px rgba(23, 23, 23, 0.1)',
    'spread-small': '0 0 60px rgba(23, 23, 23, 0.1)',
    'spread-medium': '0 15px 75px rgba(23, 23, 23, 0.16)',
    ring: `0 0 0 4px ${v('line-brand-focus')}`,
    'ring-negative': `0 0 0 4px ${v('line-negative-focus')}`,
    /** 부모 폭과 무관하게 화면 양끝까지 같은 배경을 채울 때 (clip-path 와 함께 쓴다) */
    'bleed-brand-subtle': `0 0 0 100vmax ${v('surface-brand-subtle')}`,
    /** 브라우저 자동완성 배경(노란색)을 입력창 면 색으로 덮는다 */
    autofill: `inset 0 0 0 40px ${v('surface-neutral-primary')}`,
  },
  opacity: {
    '0': '0',
    '20': '0.2',
    '40': '0.4',
    '60': '0.6',
    '80': '0.8',
    '100': '1',
  },
  maxWidth: {
    /** Grid 최대 너비 (여백 포함 1100 · 콘텐츠 1060 · xl 1440) */
    grid: '1100px',
    content: '1060px',
    'grid-xl': '1440px',
  },
};

/*
 * ── LEGACY ──────────────────────────────────────────────────────────────
 * 아직 디자인 시스템으로 옮기지 않은 화면이 쓰는 예전 토큰. 새 코드에서는 쓰지 않는다.
 * 화면을 모두 옮기면 이 블록을 지우고 theme 를 아래처럼 바꾼다.
 *   theme: {
 *     // Grid 브레이크포인트: xs 0–767 · sm 768–991 · md 992–1199 · lg 1200–
 *     screens: { tablet: { max: '1199px' }, mobile: { max: '767px' } },
 *     ...DS_THEME, // 단 opacity · maxWidth 는 extend 로 둔다
 *   }
 */
const LEGACY = {
  screens: {
    // max-width 라서 넓은 것부터 둔다. CSS 에서 뒤에 오는 mobile 이 tablet 을 덮어써야 한다
    tablet: { max: '1024px' },
    mobile: { max: '640px' },
  },
  colors: {
    gray: Object.fromEntries(
      [100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => [
        String(step),
        `var(--color-gray-${step})`,
      ]),
    ),
    main: Object.fromEntries(
      [100, 200, 300, 400, 500, 600].map((step) => [
        String(step),
        `var(--color-main-${step})`,
      ]),
    ),
    black: 'var(--color-black)',
    white: 'var(--color-white)',
    error: 'var(--color-error)',
  },
  fontSize: <
    Record<string, [string, { lineHeight: string; fontWeight: string }]>
  >{
    h1m: ['1.875rem', { lineHeight: '2.25rem', fontWeight: '500' }],
    h2b: ['1.5rem', { lineHeight: '1.8rem', fontWeight: '600' }],
    h2r: ['1.5rem', { lineHeight: '1.8rem', fontWeight: '400' }],
    h3b: ['1.25rem', { lineHeight: '1.5rem', fontWeight: '600' }],
    h3r: ['1.25rem', { lineHeight: '1.5rem', fontWeight: '400' }],
    body1b: ['1.125rem', { lineHeight: '1.35rem', fontWeight: '600' }],
    body1r: ['1.125rem', { lineHeight: '1.35rem', fontWeight: '400' }],
    body2b: ['1rem', { lineHeight: '1.4rem', fontWeight: '600' }],
    body2r: ['1rem', { lineHeight: '1.4rem', fontWeight: '400' }],
    caption1b: ['0.875rem', { lineHeight: '1.225rem', fontWeight: '600' }],
    caption1r: ['0.875rem', { lineHeight: '1.225rem', fontWeight: '400' }],
    caption2b: ['0.75rem', { lineHeight: '1.125rem', fontWeight: '600' }],
    caption2r: ['0.75rem', { lineHeight: '1.125rem', fontWeight: '400' }],
  },
  borderRadius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    '2xl': '1.5rem',
    '3xl': '2rem',
  },
};

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/entities/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/views/**/*.{js,ts,jsx,tsx,mdx}',
    './src/widgets/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/shared/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: LEGACY.screens,
    // extend 라서 Tailwind 기본값도 남는다 (예전 화면이 쓰는 text-sm · rounded · shadow 등)
    extend: {
      ...DS_THEME,
      colors: { ...LEGACY.colors, ...DS_THEME.colors },
      fontSize: { ...LEGACY.fontSize, ...DS_THEME.fontSize },
      borderRadius: { ...LEGACY.borderRadius, ...DS_THEME.borderRadius },
    },
  },
  plugins: [animate],
};

export default config;
