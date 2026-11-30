'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useMemo } from 'react';
import { ProgramNavigation } from '@/entities/program';
import { getRegistrationRoutes } from '@/shared/config';
import { withLoading } from '@/shared/hocs';
import { buttonStyles, Icon } from '@/shared/ui';
import { TableForm } from '@/shared/ui/Table';
import { standardCategories, trainingCategories } from '../../model/category';
import { useProgramQueries } from '../../model/useProgramData';

const ProgramListTable = ({ expoId }: { expoId: string }) => {
  const searchParams = useSearchParams();
  const navigation = searchParams.get('navigation') || 'standard';

  const router = useRouter();

  const { programQueries, isLoading } = useProgramQueries(expoId, navigation);

  const requestPrintCategories = useMemo(() => {
    return navigation === 'training' ? trainingCategories : standardCategories;
  }, [navigation]);

  // 서버는 'YYYY-MM-DDTHH:mm' 로 준다. 표에는 'T' 없이 날짜와 시각을 띄워 보여 준다
  const programData = useMemo(
    () =>
      (programQueries.data || []).map((program) => ({
        ...program,
        startedAt: program.startedAt.slice(0, 16).replace('T', ' '),
        endedAt: program.endedAt.slice(0, 16).replace('T', ' '),
      })),
    [programQueries.data],
  );

  const openProgram = (programId: number) =>
    router.push(
      `/admin/program/${expoId}/detail/${programId}?navigation=${navigation}`,
    );

  return withLoading({
    isLoading,
    children: (
      <div className="flex w-full flex-1 flex-col gap-24">
        <ProgramNavigation />
        {/* 이 화면은 조회·출석용이다. 회차 추가·폼 연결·정원은 신청관리 화면에서 정한다 */}
        <div className="flex items-center justify-between gap-16 rounded-16 border-1 border-solid border-neutral-tertiary bg-neutral-primary px-20 py-16 mobile:flex-col mobile:items-stretch mobile:px-16">
          <div className="flex min-w-0 items-start gap-12">
            <Icon
              name="setting"
              size={18}
              className="mt-2 shrink-0 text-neutral-tertiary"
            />
            <p className="break-keep text-label1 font-medium text-neutral-secondary">
              프로그램 회차 추가, 묶음, 신청 폼 연결, 정원·모집 기간은 프로그램
              신청 설정에서 바꿉니다.
            </p>
          </div>
          <Link
            href={getRegistrationRoutes(expoId).schedule}
            className={buttonStyles({
              size: 'medium',
              appearance: 'outlined',
              color: 'assistive',
              fullWidth: false,
            })}
          >
            프로그램 신청 설정
            <Icon name="chevronRightSmall" size={18} />
          </Link>
        </div>
        {/* 표는 공용 TableForm 이 테두리를 그린다. 회색 바탕 위에서 흰 면으로 보이게만 깐다 */}
        <div className="rounded-16">
          <TableForm
            categories={requestPrintCategories}
            data={programData}
            maxHeight="414px"
            footerType="default"
            text="프로그램 수"
            onRowClick={openProgram}
          />
        </div>
      </div>
    ),
  });
};

export default ProgramListTable;
