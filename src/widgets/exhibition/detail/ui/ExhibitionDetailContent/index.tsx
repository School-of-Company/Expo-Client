'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ExpoActionPanel,
  ExpoDetailLayout,
  useExpoPermission,
} from '@/features/exhibition/detail';
import { getExpoRoutes } from '@/shared/config';
import {
  ExpoDetail,
  ExpoStandard,
  ExpoTrainingDetail,
} from '@/shared/types/exhibition/detail/type';
import { Badge, Button, buttonStyles, Icon, PageHeader } from '@/shared/ui';

interface ExhibitionDetailContentProps {
  expoDetail: ExpoDetail;
  expoStandard: ExpoStandard[];
  expoTraining: {
    essential: ExpoTrainingDetail[];
    choice: ExpoTrainingDetail[];
  };
  params: string;
  onShare: () => void;
}

const formatDay = (day: string) => day.replaceAll('-', '.');

const ExhibitionDetailContent = ({
  expoDetail,
  expoStandard,
  expoTraining,
  params,
  onShare,
}: ExhibitionDetailContentProps) => {
  const router = useRouter();
  const permission = useExpoPermission(params);

  return (
    <>
      <PageHeader
        // 패널에서 상세로 돌아온 뒤에도 뒤로 가면 이전 패널이 아니라 관리자 메인으로 간다
        back={() => router.push('/admin')}
        eyebrow={
          <Badge tone="brand" icon="calendar">
            {formatDay(expoDetail.startedDay)} ~{' '}
            {formatDay(expoDetail.finishedDay)}
          </Badge>
        }
        title={expoDetail.title}
        actions={
          <>
            <Button
              appearance="outlined"
              color="assistive"
              size="medium"
              fullWidth={false}
              leadingIcon="share"
              onClick={onShare}
              className="mobile:flex-1"
            >
              신청 주소 공유
            </Button>
            {/* 모니터링만 하는 역할에는 수정 메뉴를 숨긴다. 실제 차단은 서버가 한다 */}
            {!permission.isMonitoringOnly && (
              <Link
                href={getExpoRoutes(params).edit}
                className={`${buttonStyles({ size: 'medium', appearance: 'solid', color: 'primary', fullWidth: false })} mobile:flex-1`}
              >
                <Icon name="pencil" size={18} />
                박람회 수정
              </Link>
            )}
          </>
        }
      />
      {/* 태블릿 이하에서는 메뉴가 위에 오므로 DOM 도 메뉴를 먼저 둔다(키보드 · 화면리더 순서). 데스크톱은 칸 위치로 오른쪽에 놓는다 */}
      <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-24 tablet:grid-cols-1">
        {/* 낮은 화면에서도 메뉴 끝까지 닿게 화면 높이를 넘으면 패널 안에서 스크롤한다 */}
        <aside className="sticky top-88 col-start-2 row-start-1 max-h-[calc(100vh-112px)] overflow-y-auto tablet:static tablet:col-start-auto tablet:row-start-auto tablet:max-h-none tablet:overflow-visible">
          <ExpoActionPanel params={params} />
        </aside>
        <div className="col-start-1 row-start-1 min-w-0 tablet:col-start-auto tablet:row-start-auto">
          <ExpoDetailLayout
            expoDetail={expoDetail}
            expoStandard={expoStandard}
            expoTraining={expoTraining}
            canEdit={!permission.isMonitoringOnly}
          />
        </div>
      </div>
    </>
  );
};

export default ExhibitionDetailContent;
