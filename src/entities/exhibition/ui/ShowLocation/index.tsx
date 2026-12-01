'use client';

import { useAddressQuery } from '@/features/exhibition/detail';
import { SectionHeader } from '@/shared/ui';

interface Props {
  latitude: number;
  longitude: number;
  detailAddress: string;
}

const ShowLocation = ({ latitude, longitude, detailAddress }: Props) => {
  const { data: address } = useAddressQuery(latitude, longitude);

  return (
    <div className="flex flex-col gap-16">
      <SectionHeader title="장소" />
      <dl className="grid grid-cols-[72px_1fr] gap-x-16 gap-y-8 text-label1">
        <dt className="font-medium text-neutral-tertiary">주소</dt>
        <dd className="break-keep font-regular text-neutral-primary">
          {address || '주소를 찾을 수 없습니다.'}
        </dd>
        <dt className="font-medium text-neutral-tertiary">상세주소</dt>
        <dd className="break-keep font-regular text-neutral-primary">
          {detailAddress || '-'}
        </dd>
      </dl>
    </div>
  );
};

export default ShowLocation;
