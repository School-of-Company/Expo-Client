/**
 * CSS 를 쓸 수 없는 곳(canvas 등)에서 쓰는 디자인 시스템 색 값.
 * 화면 요소에는 tailwind 토큰 클래스를 쓴다. 값은 globals.css 의 --ds-* 와 같게 유지한다.
 */
export const CANVAS_COLORS = {
  staticWhite: '#ffffff',
  foregroundNeutralPrimary: '#171719',
} as const;

/** 종이에 인쇄하는 문서(명찰 · 종이 QR)에서 쓰는 색 */
export const PRINT_COLORS = {
  ink: '#000000',
  cutLine: '#989ba2',
} as const;
