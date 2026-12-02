'use client';

import Link from 'next/link';
import { getExpoActions } from '@/entities/exhibition';
import { getExpoRoutes, getRegistrationRoutes } from '@/shared/config';
import { Card, Icon, type IconName } from '@/shared/ui';
import { useExpoPermission } from '../../model/useExpoPermission';

interface ExpoActionPanelProps {
  params: string;
}

interface PanelAction {
  title: string;
  description: string;
  href: string;
  icon: IconName;
}

type PanelGroup = { title: string; actions: PanelAction[] };

// 박람회 운영 페이지는 getExpoActions 전체를 카드로 보여 주고, 패널은 자주 쓰는 메뉴만 간추려 보여 준다
const getPanelGroups = (
  expoId: string,
  permission: ReturnType<typeof useExpoPermission>,
): PanelGroup[] => {
  const actions = getExpoActions(expoId);
  const expoRoutes = getExpoRoutes(expoId);
  const registrationRoutes = getRegistrationRoutes(expoId);

  const monitoringAction: PanelAction = {
    title: '모니터링/관리',
    description: '실시간 대시보드·접수대장·행정 이력·입·퇴장',
    href: registrationRoutes.dashboard,
    icon: 'presentation',
  };

  // 메뉴는 역할에 맞게 숨기기만 한다. 실제 차단은 서버가 한다
  if (permission.isMonitoringOnly) {
    return [{ title: '운영', actions: [monitoringAction] }];
  }

  const groups: PanelGroup[] = [
    {
      title: '준비',
      actions: [
        { ...actions.features, icon: 'tune' },
        { ...actions.formCreate, icon: 'documentText' },
        {
          // 만든 등록용 폼·만족도 조사는 신청관리 폼 탭에서 고친다
          title: '폼 수정',
          description: '등록용 폼·만족도 조사 수정',
          href: registrationRoutes.forms,
          icon: 'write',
        },
        {
          title: '신청관리',
          description: '프로그램 신청 회차·모집 관리',
          href: registrationRoutes.schedule,
          icon: 'calendar',
        },
      ],
    },
    {
      title: '운영',
      actions: [
        {
          title: 'QR',
          description: '현장 등록 QR·박람회 입장·종이 QR 발급',
          href: expoRoutes.qr,
          icon: 'apps',
        },
        { ...actions.participants, icon: 'persons' },
        {
          title: '만족도 조사',
          description: '만족도 조사 관리',
          href: registrationRoutes.survey,
          icon: 'faceSmile',
        },
        monitoringAction,
      ],
    },
  ];

  if (permission.canManageMembers) {
    groups.push({
      title: '운영진',
      actions: [
        {
          title: '운영진',
          description: '운영진 초대·역할 변경, 스태프 링크 발급·회수',
          href: expoRoutes.members,
          icon: 'personPlus',
        },
      ],
    });
  }

  return groups;
};

/** 박람회 상세 오른쪽 관리 메뉴. 각 메뉴는 이름 · 설명 · 이동 표시를 가진 목록 칸이다 */
const ExpoActionPanel = ({ params }: ExpoActionPanelProps) => {
  const permission = useExpoPermission(params);

  return (
    <Card as="div" padding="none" className="overflow-hidden">
      {getPanelGroups(params, permission).map((group, index) => (
        <section
          key={group.title}
          aria-label={group.title}
          className={
            index > 0 ? 'border-t-1 border-solid border-neutral-tertiary' : ''
          }
        >
          <h2 className="px-20 pb-4 pt-16 text-label2 font-bold text-neutral-tertiary">
            {group.title}
          </h2>
          <ul className="flex flex-col px-8 pb-8">
            {group.actions.map((action) => (
              <li key={action.title}>
                <Link
                  href={action.href}
                  className="interaction group flex items-center gap-12 rounded-12 px-12 py-10 transition-colors duration-150 focus-visible:shadow-ring"
                >
                  <Icon
                    name={action.icon}
                    size={20}
                    className="shrink-0 text-neutral-tertiary"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-label1 font-bold text-neutral-primary">
                      {action.title}
                    </span>
                    <span className="truncate text-caption1 font-regular text-neutral-tertiary">
                      {action.description}
                    </span>
                  </span>
                  <Icon
                    name="chevronRightSmall"
                    size={20}
                    className="shrink-0 text-neutral-quaternary"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Card>
  );
};

export default ExpoActionPanel;
