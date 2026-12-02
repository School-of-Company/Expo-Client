'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { getPublicStandardProgram } from '@/shared/api/getStandardProgram';
import { getTrainingProgram } from '@/shared/api/getTrainingProgram';
import { Program } from '@/shared/types/program/list/type';
import { Card, FormField, Icon, Select, TextButton } from '@/shared/ui';
import {
  ProgramScanType,
  useProgramAttendanceScan,
} from '../../model/useProgramAttendanceScan';
import ProgramScanPanel from '../ProgramScanPanel';
import ProgramScanResultCard from '../ProgramScanResultCard';

const TYPE_LABEL: Record<ProgramScanType, string> = {
  standard: '일반 프로그램',
  training: '연수 프로그램',
};

// '2025-05-01T10:00:00' → '05.01 10:00'
const toShortTime = (value: string) =>
  value.length >= 16
    ? `${value.slice(5, 7)}.${value.slice(8, 10)} ${value.slice(11, 16)}`
    : value;

const ProgramAttendance = ({
  expoId,
  programId,
  type,
}: {
  expoId: string;
  programId: string;
  type: ProgramScanType;
}) => {
  const { submitScan, lastResult, isProcessing } = useProgramAttendanceScan({
    expoId,
    programId,
    type,
  });
  return (
    <div className="flex flex-col gap-16">
      <ProgramScanResultCard result={lastResult} isProcessing={isProcessing} />
      <ProgramScanPanel onScan={submitScan} />
    </div>
  );
};

/**
 * 스태프 링크 화면의 프로그램 출석. 스태프 토큰은 프로그램 목록(관리자 조회)을 못 읽어서
 * 참가자 신청 화면이 쓰는 공개 목록으로 회차를 고른다
 */
const StaffProgramScanPanel = ({ expoId }: { expoId: string }) => {
  const [type, setType] = useState<ProgramScanType>('standard');
  const [programId, setProgramId] = useState('');
  const programs = useQuery<Program[], Error>({
    queryKey: ['staffPrograms', expoId, type],
    queryFn: () =>
      type === 'standard'
        ? getPublicStandardProgram(expoId)
        : getTrainingProgram(expoId),
  });
  const sorted = [...(programs.data ?? [])].sort((a, b) =>
    a.startedAt.localeCompare(b.startedAt),
  );

  return (
    <div className="flex flex-col gap-16">
      <Card as="section" className="flex flex-col gap-20">
        {/* Segmented Control (Large 48 · 바깥 padding 4 · r14) */}
        <div
          role="group"
          aria-label="프로그램 종류"
          className="flex gap-4 rounded-14 bg-neutral-secondary p-4"
        >
          {(['standard', 'training'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => {
                setType(value);
                setProgramId('');
              }}
              className={`flex h-40 flex-1 items-center justify-center rounded-10 px-12 text-body2 transition-colors duration-150 focus-visible:shadow-ring ${
                type === value
                  ? 'bg-neutral-primary font-bold text-neutral-primary shadow-xsmall'
                  : 'font-medium text-neutral-tertiary hover:text-neutral-secondary'
              }`}
            >
              {TYPE_LABEL[value]}
            </button>
          ))}
        </div>
        <FormField label="출석을 받을 회차">
          <Select
            value={programId}
            onChange={(event) => setProgramId(event.target.value)}
            disabled={programs.isLoading || programs.isError}
          >
            <option value="">
              {programs.isLoading ? '불러오는 중...' : '회차를 고르세요'}
            </option>
            {sorted.map((program) => (
              <option key={program.id} value={String(program.id)}>
                {toShortTime(program.startedAt)} {program.title}
              </option>
            ))}
          </Select>
        </FormField>
        {programs.isError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-12"
          >
            <p className="flex min-w-0 items-start gap-6 break-keep text-label1 font-medium text-negative">
              <Icon
                name="circleExclamationFill"
                size={16}
                className="mt-2 shrink-0"
              />
              {programs.error.message}
            </p>
            <TextButton size="small" onClick={() => programs.refetch()}>
              다시 시도
            </TextButton>
          </div>
        )}
        {programs.isSuccess && sorted.length === 0 && (
          <p className="text-label1 font-regular text-neutral-tertiary">
            {TYPE_LABEL[type]} 회차가 없습니다.
          </p>
        )}
      </Card>
      {programId ? (
        <ProgramAttendance
          key={`${type}-${programId}`}
          expoId={expoId}
          programId={programId}
          type={type}
        />
      ) : (
        <p className="break-keep rounded-16 border-1 border-dashed border-neutral-secondary bg-neutral-primary px-20 py-24 text-center text-body1 font-regular text-neutral-tertiary">
          회차를 고르면 QR 스캔을 시작합니다.
        </p>
      )}
    </div>
  );
};

export default StaffProgramScanPanel;
