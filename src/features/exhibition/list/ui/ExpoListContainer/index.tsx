'use client';

import Link from 'next/link';
import React from 'react';
import { ExpoListItem } from '@/entities/exhibition';
import { useExpoPage } from '@/shared/queries';
import {
  buttonStyles,
  Card,
  EmptyState,
  Icon,
  NavigationBar,
  PageHeader,
  QueryError,
  Skeleton,
} from '@/shared/ui';
import { useExpoValid } from '../../model/useExpoValid';
import { useProgramFormCounts } from '../../model/useProgramFormCounts';

const CREATE_HREF = '/admin/exhibition/create';

/** 박람회 만들기. 주소로 가는 동작이라 링크로 둔다(새 탭 열기 · 미리 불러오기) */
const CreateLink = ({ className = '' }: { className?: string }) => (
  <Link
    href={CREATE_HREF}
    className={`${buttonStyles({ size: 'medium', appearance: 'solid', color: 'primary', fullWidth: false })} ${className}`}
  >
    <Icon name="plus" size={18} />
    박람회 만들기
  </Link>
);

const ListSkeleton = () => (
  <>
    {Array.from({ length: 6 }, (_, index) => (
      <li
        key={index}
        aria-hidden
        className="overflow-hidden rounded-16 border-1 border-solid border-neutral-tertiary bg-neutral-primary"
      >
        <Skeleton className="aspect-[16/9] w-full rounded-none" />
        <div className="flex flex-col gap-8 p-16">
          <Skeleton className="h-16 w-1/3" />
          <Skeleton className="h-24 w-2/3" />
          <Skeleton className="h-20 w-full" />
        </div>
      </li>
    ))}
  </>
);

const ExpoListContainer = () => {
  const { data: expoPage, isPending, isError, refetch } = useExpoPage();
  const expoList = expoPage?.content;
  const { data: expoValidMap } = useExpoValid();
  const programFormCounts = useProgramFormCounts(
    expoList?.map(({ id }) => id) ?? [],
  );
  // 마지막 쪽을 넘긴 주소는 useExpoPage 가 마지막 쪽으로 보내므로 빈 목록으로 보지 않는다
  const isEmpty =
    !isPending &&
    !isError &&
    !expoList?.length &&
    (expoPage?.totalPages ?? 0) === 0;

  return (
    <>
      <PageHeader
        title="박람회"
        description="박람회를 만들고 폼·QR·참가자를 한곳에서 관리하세요."
        // 빈 목록이면 안내 안의 버튼 하나만 둔다(한 화면에 주 버튼 하나)
        actions={isEmpty ? undefined : <CreateLink className="mobile:w-full" />}
      />

      {/* 실패를 빈 목록처럼 보이지 않게 따로 알린다 */}
      {isError && (
        <Card>
          <QueryError
            message="박람회 목록을 불러오지 못했어요"
            onRetry={() => refetch()}
          />
        </Card>
      )}

      {isEmpty && (
        <Card>
          <EmptyState
            icon="company"
            title="아직 만든 박람회가 없어요"
            description="첫 박람회를 만들면 여기에 모아 보여드려요."
            action={<CreateLink />}
          />
        </Card>
      )}

      {(isPending || !!expoList?.length) && (
        <ul className="grid grid-cols-3 gap-20 tablet:grid-cols-2 mobile:grid-cols-1 mobile:gap-16">
          {isPending ? (
            <ListSkeleton />
          ) : (
            expoList?.map((item) => (
              <li key={item.id} className="flex min-w-0">
                <ExpoListItem
                  id={item.id}
                  coverImage={item.coverImage}
                  title={item.title}
                  description={item.description}
                  startedDay={item.startedDay}
                  finishedDay={item.finishedDay}
                  formStatus={expoValidMap?.get(item.id)}
                  programFormCount={programFormCounts.get(item.id)}
                  myRole={item.myRole}
                />
              </li>
            ))
          )}
        </ul>
      )}

      {expoPage && (
        <div className="mt-40 flex justify-center">
          <NavigationBar totalPage={expoPage.totalPages} />
        </div>
      )}
    </>
  );
};

export default ExpoListContainer;
