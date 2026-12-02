'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { getExpoPage } from '@/shared/api/getExpoPage';
import { FUTURE_EDU_EXPO_ID, getRegistrationRoutes } from '@/shared/config';
import { withLoading } from '@/shared/hocs';
import { ExpoItem } from '@/shared/types/admin/type';
import {
  buttonStyles,
  Card,
  EmptyState,
  Icon,
  PageHeader,
  PageLayout,
  QueryError,
} from '@/shared/ui';
import { Header } from '@/widgets/layout';

// 미래교육박람회 전용 대시보드. 박람회 ID 를 정해 두면(NEXT_PUBLIC_FUTURE_EDU_EXPO_ID) 바로 그 박람회로,
// 없으면 박람회 목록에서 제목에 '미래교육박람회'가 들어간 박람회를 찾아 들어간다.
const CONFIGURED_EXPO_ID = FUTURE_EDU_EXPO_ID;
const TITLE_KEYWORD = '미래교육박람회';
const PAGE_SIZE = 100;
// 박람회가 아주 많아도 목록을 끝없이 읽지 않는다
const MAX_PAGES = 5;

const normalizeTitle = (title: string) => title.replace(/\s+/g, '');

const findFutureEduExpos = async (): Promise<ExpoItem[]> => {
  const expos: ExpoItem[] = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const { content, hasNext } = await getExpoPage(page, PAGE_SIZE);
    expos.push(...content);
    if (!hasNext) break;
  }
  return expos
    .filter(({ title }) => normalizeTitle(title).includes(TITLE_KEYWORD))
    .sort((a, b) => b.startedDay.localeCompare(a.startedDay));
};

const FutureEduExpoEntryPage = () => {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['futureEduExpos'],
    queryFn: findFutureEduExpos,
    enabled: !CONFIGURED_EXPO_ID,
  });

  const targetId =
    CONFIGURED_EXPO_ID ?? (data?.length === 1 ? data[0].id : null);

  useEffect(() => {
    if (targetId) router.replace(getRegistrationRoutes(targetId).dashboard);
  }, [targetId, router]);

  const renderBody = () => {
    if (isError) {
      return (
        <Card className="flex flex-1">
          <QueryError
            message="박람회 목록을 불러오지 못했습니다."
            onRetry={() => refetch()}
          />
        </Card>
      );
    }
    if (!data || targetId) return null;
    if (data.length === 0) {
      return (
        <Card>
          <EmptyState
            icon="company"
            title="미래교육박람회를 찾지 못했습니다."
            description="제목에 '미래교육박람회'가 들어간 박람회가 없습니다."
            action={
              <Link
                href="/admin"
                className={buttonStyles({
                  size: 'medium',
                  appearance: 'outlined',
                  color: 'assistive',
                })}
              >
                박람회 목록으로
              </Link>
            }
          />
        </Card>
      );
    }
    return (
      <>
        <PageHeader
          title="관리할 미래교육박람회를 고르세요"
          description="고른 박람회의 실시간 대시보드로 이동해요."
        />
        <Card as="section" padding="none" className="overflow-hidden">
          <ul className="divide-y-1 divide-solid divide-neutral-tertiary">
            {data.map((expo) => (
              <li key={expo.id}>
                <Link
                  href={getRegistrationRoutes(expo.id).dashboard}
                  className="interaction flex items-center gap-16 px-20 py-16 focus-visible:shadow-ring"
                >
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-16 mobile:flex-col mobile:items-start mobile:gap-4">
                    <span className="text-body1 font-bold text-neutral-primary">
                      {expo.title}
                    </span>
                    <span className="shrink-0 text-label1 font-regular text-neutral-tertiary">
                      {expo.startedDay} ~ {expo.finishedDay}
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
        </Card>
      </>
    );
  };

  return (
    <PageLayout header={<Header />}>
      {withLoading({
        isLoading: isLoading || !!targetId,
        children: renderBody(),
      })}
    </PageLayout>
  );
};

export default FutureEduExpoEntryPage;
