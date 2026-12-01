'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Icon, { type IconName } from '../Icon';
import IconButton from '../IconButton';
import Portal from '../Portal';

export interface MenuItem {
  label: string;
  icon?: IconName;
  onSelect: () => void;
  /** 위험한 동작(삭제 등)은 빨간 글자 */
  tone?: 'negative';
  disabled?: boolean;
}

interface MenuProps {
  /** 펼치는 버튼의 접근성 이름 */
  label: string;
  items: MenuItem[];
  icon?: IconName;
  className?: string;
}

/**
 * Figma Menu: 아이콘 버튼을 누르면 떠 있는 목록이 열린다.
 * 표처럼 넘침이 잘리는 곳에서도 보이게 body 에 고정 위치로 그린다
 */
const Menu = ({
  label,
  items,
  icon = 'moreHorizontal',
  className = '',
}: MenuProps) => {
  const [position, setPosition] = useState<{
    top: number;
    right: number;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const menuId = useId();
  const isOpen = position !== null;

  const close = () => setPosition(null);

  const toggle = () => {
    if (isOpen) return close();
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({
      top: rect.bottom + 4,
      right: window.innerWidth - rect.right,
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    listRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !listRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      )
        close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        triggerRef.current?.focus();
      }
    };
    // 스크롤하면 버튼과 목록이 떨어지므로 닫는다
    const onScroll = () => close();
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [isOpen]);

  return (
    <>
      <IconButton
        ref={triggerRef}
        icon={icon}
        label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        className={className}
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
      />
      {position && (
        <Portal>
          <ul
            ref={listRef}
            id={menuId}
            role="menu"
            aria-label={label}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-50 flex min-w-[168px] flex-col gap-2 rounded-12 border-1 border-solid border-neutral-tertiary bg-elevated-primary p-6 shadow-medium"
            style={{ top: position.top, right: position.right }}
          >
            {items.map((item) => (
              <li key={item.label} role="none">
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    close();
                    // 목록이 사라지기 전에 포커스를 트리거로 옮긴다. 이 동작이 확인 대화상자를 열면
                    // 대화상자는 지금 포커스를 기억했다가 닫힐 때 돌려주는데, 사라진 항목이면 갈 곳이 없다
                    triggerRef.current?.focus();
                    item.onSelect();
                  }}
                  className={`interaction flex h-40 w-full items-center gap-8 rounded-8 px-10 text-left text-label1 font-medium focus-visible:shadow-ring disabled:cursor-not-allowed disabled:text-disable ${
                    item.tone === 'negative'
                      ? 'text-negative'
                      : 'text-neutral-primary'
                  }`}
                >
                  {item.icon && (
                    <Icon name={item.icon} size={18} className="shrink-0" />
                  )}
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </Portal>
      )}
    </>
  );
};

export default Menu;
