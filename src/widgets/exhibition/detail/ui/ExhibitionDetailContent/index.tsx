'use client';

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
import { Badge, Button, PageHeader } from '@/shared/ui';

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
              <Button
                size="medium"
                fullWidth={false}
                leadingIcon="pencil"
                onClick={() => router.push(getExpoRoutes(params).edit)}
                className="mobile:flex-1"
              >
                박람회 수정
              </Button>
            )}
          </>
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-24 tablet:grid-cols-1">
        <div className="tablet:order-2">
          <ExpoDetailLayout
            expoDetail={expoDetail}
            expoStandard={expoStandard}
            expoTraining={expoTraining}
          />
        </div>
        <aside className="sticky top-88 tablet:static tablet:order-1">
          <ExpoActionPanel params={params} />
        </aside>
      </div>
    </>
  );
};

export default ExhibitionDetailContent;
