'use client';

import { useEffect, useState } from 'react';
import { ICON_BOX, type IconName } from './icons.generated';
import type { SVGProps } from 'react';

/** 디자인 시스템 Dimension 토큰 중 아이콘에 쓰는 크기 */
export type IconSize =
  | 12
  | 14
  | 16
  | 18
  | 20
  | 24
  | 28
  | 32
  | 36
  | 40
  | 48
  | 56
  | 64;

interface IconProps extends Omit<
  SVGProps<SVGSVGElement>,
  'width' | 'height' | 'viewBox'
> {
  name: IconName;
  /** 높이 기준 px. 기본 24 */
  size?: IconSize;
  /** 스크린리더용 이름. 없으면 장식용으로 숨긴다 */
  label?: string;
}

const iconUrl = (name: IconName) => `/icons/${name}.svg`;

// 아이콘 파일에서 꺼낸 <path> 들. 같은 아이콘은 한 번만 받는다
const markupCache = new Map<IconName, string>();
const pending = new Map<IconName, Promise<string | null>>();

const loadMarkup = (name: IconName): Promise<string | null> => {
  const cached = markupCache.get(name);
  if (cached) return Promise.resolve(cached);
  const running = pending.get(name);
  if (running) return running;

  const request = fetch(iconUrl(name))
    .then((res) => (res.ok ? res.text() : null))
    .then((text) => {
      // public/icons 의 생성 파일: <symbol id="icon" ...><path …/></symbol>
      const inner = text?.match(/<symbol[^>]*>([\s\S]*)<\/symbol>/)?.[1];
      if (!inner) return null;
      markupCache.set(name, inner);
      return inner;
    })
    .catch(() => null)
    .finally(() => pending.delete(name));
  pending.set(name, request);
  return request;
};

/**
 * 디자인 시스템 아이콘. 색은 `currentColor` 를 따르므로 `text-*` 클래스로 바꾼다.
 * 모양은 public/icons/{name}.svg 에 있어 JS 번들에 넣지 않는다.
 * 처음에는 <use> 로 그리고, 파일을 받으면 <path> 를 svg 안에 직접 넣는다.
 * (외부 <use> 는 피그마 가져오기 · 화면 캡처 도구가 따라가지 못해 아이콘이 빠진다)
 * 예: <Icon name="chevronDown" size={20} className="text-neutral-tertiary" />
 */
const Icon = ({ name, size = 24, label, ...props }: IconProps) => {
  const [boxWidth, boxHeight] = ICON_BOX[name] ?? [24, 24];
  const [markup, setMarkup] = useState(() => markupCache.get(name) ?? null);

  useEffect(() => {
    let active = true;
    setMarkup(markupCache.get(name) ?? null);
    loadMarkup(name).then((loaded) => {
      if (active && loaded) setMarkup(loaded);
    });
    return () => {
      active = false;
    };
  }, [name]);

  return (
    <svg
      width={(boxWidth / boxHeight) * size}
      height={size}
      viewBox={`0 0 ${boxWidth} ${boxHeight}`}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable={false}
      {...props}
    >
      {markup ? (
        // 우리 저장소의 생성 파일(public/icons)만 넣는다
        <g dangerouslySetInnerHTML={{ __html: markup }} />
      ) : (
        <use href={`${iconUrl(name)}#icon`} />
      )}
    </svg>
  );
};

export default Icon;
export type { IconName };
