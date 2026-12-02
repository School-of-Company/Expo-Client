'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { navItems } from './navigationItems';

export const useNavigation = () => {
  const pathname = usePathname();

  // 하위 경로에서도 메뉴가 켜지도록 경로가 가장 길게 겹치는 메뉴 하나만 활성으로 본다.
  const activeHref = useMemo(() => {
    return navItems
      .filter(
        ({ href }) =>
          pathname === href ||
          (href !== '/' && pathname.startsWith(`${href}/`)),
      )
      .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  }, [pathname]);

  const isActive = useMemo(
    () => (path: string) => path === activeHref,
    [activeHref],
  );

  return { navItems, isActive };
};
