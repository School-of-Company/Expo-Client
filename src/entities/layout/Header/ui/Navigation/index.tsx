'use client';

import Link from 'next/link';
import { Icon } from '@/shared/ui';
import { NavItem } from '../../model/types';
import { useNavigation } from '../../model/useNavigation';

const Navigation = () => {
  const { navItems, isActive } = useNavigation();

  return (
    <nav aria-label="관리자 메뉴" className="flex items-center gap-4">
      {navItems.map((item: NavItem) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            // 모바일은 글자를 숨기므로 이름을 따로 주고, 아이콘만 남아도 44px 을 누를 수 있게 한다
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
            className={`interaction flex h-44 min-w-44 items-center justify-center gap-6 rounded-10 px-12 transition-colors duration-150 focus-visible:shadow-ring mobile:px-10 ${
              active
                ? 'bg-brand-subtle text-brand'
                : 'text-neutral-tertiary hover:text-neutral-primary'
            }`}
          >
            <Icon name={item.icon} size={20} />
            <span className="text-label1 font-bold mobile:hidden">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

export default Navigation;
