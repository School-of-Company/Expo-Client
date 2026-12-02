'use client';

import { SectionHeader } from '@/shared/ui';
import { useRegistrationExpo } from '../../../common';
import AttendanceOverview from '../AttendanceOverview';

/** 행사 당일 입구 모니터에 띄우는 입·퇴장 전용 화면 */
const AttendanceMonitor = () => {
  const { expo } = useRegistrationExpo();

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-20">
      <SectionHeader
        title="실시간 입·퇴장 현황"
        description={`${expo ? `${expo.title} · ` : ''}행사장 출입 기록 모니터링`}
      />

      <AttendanceOverview />
    </div>
  );
};

export default AttendanceMonitor;
