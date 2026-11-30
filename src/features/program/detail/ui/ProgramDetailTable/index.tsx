'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  programRosterRequest,
  useReportExcelDownload,
} from '@/features/registration/common';
import { withLoading } from '@/shared/hocs';
import { useExcelDownload } from '@/shared/model';
import { Button, Icon, PageHeader } from '@/shared/ui';
import { TableForm } from '@/shared/ui/Table';
import { programCategories } from '../../model/category';
import { useProgramAttendanceScan } from '../../model/useProgramAttendanceScan';
import { useProgramDetailQueries } from '../../model/useProgramDetailData';
import ProgramScanPanel from '../ProgramScanPanel';
import ProgramScanResultCard from '../ProgramScanResultCard';

const ProgramDetailTable = ({
  expoId,
  programId,
}: {
  expoId: string;
  programId: string;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate: downloadExcel, isPending: isExcelExporting } =
    useExcelDownload();
  const { mutate: downloadReport, isPending: isReportExporting } =
    useReportExcelDownload(() => {});
  const isExporting = isExcelExporting || isReportExporting;
  const navigation = searchParams.get('navigation') || 'standard';
  const { programDetailQueries, isLoading } = useProgramDetailQueries(
    programId,
    navigation,
  );
  const { submitScan, lastResult, isProcessing } = useProgramAttendanceScan({
    expoId,
    programId,
    type: navigation === 'standard' ? 'standard' : 'training',
  });
  const programDetailData = programDetailQueries.data || [];

  const TraineeProgramActions = {
    exportExcel: () => downloadExcel({ path: `/excel/${expoId}` }),
  };
  const StandardProgramActions = {
    exportExcel: () =>
      downloadReport({
        expoId,
        request: programRosterRequest(Number(programId)),
      }),
  };

  const filteActions =
    navigation === 'standard' ? StandardProgramActions : TraineeProgramActions;

  // 신청 명단과 달리 출석 서비스의 실제 입실 기록을 합친 파일이다. 회차 유형+ID 로 요청한다
  const downloadAttendanceResult = () =>
    downloadExcel({
      path: `/excel/expos/${encodeURIComponent(expoId)}/program-attendances`,
      params: {
        programType: navigation === 'standard' ? 'STANDARD' : 'TRAINING',
        programId,
      },
    });

  return withLoading({
    isLoading,
    children: (
      <div className="flex w-full flex-1 flex-col">
        <PageHeader
          back={() =>
            router.push(
              `/admin/program/${encodeURIComponent(expoId)}?navigation=${navigation}`,
            )
          }
          eyebrow={
            navigation === 'standard' ? '일반 프로그램' : '연수 프로그램'
          }
          title="프로그램"
          description="QR을 스캔해 출석을 기록하고 참가자 명단을 확인하세요."
          actions={
            <Button
              appearance="outlined"
              color="assistive"
              size="medium"
              fullWidth={false}
              leadingIcon="download"
              disabled={isExporting}
              onClick={downloadAttendanceResult}
              className="mobile:w-full"
            >
              {isExporting ? '받는 중...' : '출석결과 엑셀'}
            </Button>
          }
        />
        <div className="flex flex-col gap-24">
          <section className="grid grid-cols-2 gap-24 mobile:gap-16 tablet:grid-cols-1">
            <ProgramScanPanel onScan={submitScan} />
            <ProgramScanResultCard
              result={lastResult}
              isProcessing={isProcessing}
            />
          </section>
          <div className="flex flex-col gap-12">
            <p className="flex items-start gap-8 break-keep rounded-12 border-1 border-solid border-neutral-tertiary bg-neutral-primary px-16 py-12 text-label1 font-regular text-neutral-secondary">
              <Icon name="download" size={16} className="mt-2 shrink-0" />
              {navigation === 'standard'
                ? '아래 Excel은 이 회차의 확정 신청 명단입니다. 실제 입실 기록은 출석결과 엑셀로 받습니다.'
                : '아래 Excel은 회차별이 아니라 행사 전체 연수자와 신청 강연 명단입니다. 이 회차의 실제 입실 기록은 출석결과 엑셀로 받습니다.'}
            </p>
            {/* 표는 공용 TableForm 이 테두리를 그린다. 회색 바탕 위에서 흰 면으로 보이게만 깐다 */}
            <div className="rounded-16">
              <TableForm
                categories={programCategories}
                data={programDetailData}
                maxHeight="414px"
                footerType="file"
                text="인원 수"
                actions={filteActions}
                selectItemBoolean={false}
                isExporting={isExporting}
              />
            </div>
          </div>
        </div>
      </div>
    ),
  });
};

export default ProgramDetailTable;
