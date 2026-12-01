'use client';

import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';
import { useRegistrationExpo } from '@/features/registration/common';
import { PageHeader } from '@/shared/ui';

interface RegistrationPageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** 박람회 관리 화면 머리. 박람회 상세 패널에서 들어오므로 뒤로 가면 상세로 돌아간다 */
const RegistrationPageHeader = (props: RegistrationPageHeaderProps) => {
  const router = useRouter();
  const { expoId, expo } = useRegistrationExpo();

  return (
    <PageHeader
      {...props}
      eyebrow={expo?.title}
      back={() =>
        router.push(`/admin/exhibition/detail/${encodeURIComponent(expoId)}`)
      }
    />
  );
};

export default RegistrationPageHeader;
