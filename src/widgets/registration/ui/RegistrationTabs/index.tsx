'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRegistrationExpo } from '@/features/registration/common';
import { getExpoRoutes } from '@/shared/config';
import { buttonStyles, Icon } from '@/shared/ui';
import RegistrationPageHeader from '../RegistrationPageHeader';

/**
 * 모니터링 화면(대시보드·접수대장·행정 이력·입·퇴장)의 머리와 그 사이를 오가는 탭.
 * 신청관리처럼 박람회 상세 패널에서 들어오는 화면에서는 아무것도 그리지 않는다.
 * 대시보드는 하위 경로가 모두 앞에 붙어 있어 정확히 같을 때만 켠다
 */
const RegistrationTabs = () => {
  const pathname = usePathname();
  const { expoId, routes } = useRegistrationExpo();

  const tabs = [
    { href: routes.dashboard, label: '실시간 대시보드', exact: true },
    { href: routes.attendance, label: '실시간 입·퇴장' },
    { href: routes.applications, label: '접수대장' },
    { href: routes.history, label: '행정 이력' },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  if (!tabs.some(({ href, exact }) => isActive(href, exact))) return null;

  return (
    <div className="mb-24 flex w-full flex-col mobile:mb-20">
      <RegistrationPageHeader
        className="!mb-20"
        title="모니터링/관리"
        description="신청 · 입장 현황과 처리 이력을 한곳에서 확인하세요."
        actions={
          <Link
            href={getExpoRoutes(expoId).applicationForms}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonStyles({ size: 'medium', appearance: 'outlined', color: 'assistive' })} mobile:self-start`}
          >
            사용자 신청화면
            <Icon name="arrowUpRight" size={18} />
          </Link>
        }
      />
      <nav
        aria-label="모니터링/관리 메뉴"
        className="overflow-x-auto border-b-1 border-solid border-neutral-tertiary"
      >
        <ul className="flex gap-24 mobile:gap-16">
          {tabs.map(({ href, label, exact }) => {
            const active = isActive(href, exact);
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`interaction-light flex h-48 items-center whitespace-nowrap border-b-2 border-solid px-2 text-body1 focus-visible:shadow-ring mobile:text-label1 ${
                    active
                      ? 'border-brand font-bold text-neutral-primary mobile:font-bold'
                      : 'border-transparent font-medium text-neutral-tertiary hover:text-neutral-primary mobile:font-medium'
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default RegistrationTabs;
