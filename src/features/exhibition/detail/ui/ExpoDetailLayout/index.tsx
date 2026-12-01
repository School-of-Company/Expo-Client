'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  ContentListText,
  ContentText,
  KaKaoMap,
  ShowLocation,
} from '@/entities/exhibition';
import DefaultExpo from '@/shared/assets/png/DefaultExpo.png';
import { isValidSrc } from '@/shared/model';
import {
  ExpoDetail,
  ExpoStandard,
  ExpoTrainingDetail,
} from '@/shared/types/exhibition/detail/type';
import { Card, EmptyState, SectionHeader } from '@/shared/ui';

interface ExpoDetailLayoutProps {
  expoDetail: ExpoDetail;
  expoStandard: ExpoStandard[];
  expoTraining: {
    essential: ExpoTrainingDetail[];
    choice: ExpoTrainingDetail[];
  };
  /** 박람회를 수정할 수 있는 역할인지. 아니면 '박람회 수정에서' 안내를 빼다 */
  canEdit?: boolean;
}

/** 박람회 상세 본문: 표지 · 소개 · 프로그램 · 장소 카드 */
const ExpoDetailLayout = ({
  expoDetail,
  expoStandard,
  expoTraining,
  canEdit = true,
}: ExpoDetailLayoutProps) => {
  // 주소 형식이 맞아도 불러오지 못하면(권한·삭제 등) 기본 이미지로 바꾼다
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safeSrc =
    expoDetail.coverImage &&
    isValidSrc(expoDetail.coverImage) &&
    expoDetail.coverImage !== failedSrc
      ? expoDetail.coverImage
      : DefaultExpo;

  const hasProgram =
    expoStandard?.length > 0 ||
    expoTraining?.essential.length > 0 ||
    expoTraining?.choice.length > 0;

  return (
    <div className="flex w-full flex-col gap-16">
      <Card padding="none" className="overflow-hidden">
        <div className="relative aspect-[16/9] w-full bg-neutral-secondary">
          <Image
            src={safeSrc}
            onError={() => setFailedSrc(expoDetail.coverImage)}
            alt={`${expoDetail.title} 표지`}
            fill
            sizes="(max-width: 1024px) 100vw, 700px"
            className="object-cover"
            priority
          />
        </div>
      </Card>

      <Card>
        <ContentText title="초대의 글" content={expoDetail.description} />
      </Card>

      <Card className="flex flex-col gap-20">
        <SectionHeader title="프로그램" />
        {hasProgram ? (
          <div className="flex flex-col gap-24">
            {expoStandard?.length > 0 && (
              <ContentListText data={expoStandard} title="참가자 프로그램" />
            )}
            {expoTraining?.essential.length > 0 && (
              <ContentListText
                data={expoTraining.essential}
                title="교원 필수 연수"
              />
            )}
            {expoTraining?.choice.length > 0 && (
              <ContentListText data={expoTraining.choice} title="교원 연수" />
            )}
          </div>
        ) : (
          <EmptyState
            icon="calendar"
            title="등록된 프로그램이 없어요"
            description={
              canEdit
                ? '박람회 수정에서 프로그램과 연수 회차를 추가할 수 있어요.'
                : undefined
            }
            className="py-32"
          />
        )}
      </Card>

      <Card className="flex flex-col gap-16">
        <ShowLocation
          latitude={Number(expoDetail.y)}
          longitude={Number(expoDetail.x)}
          detailAddress={expoDetail.location}
        />
        <KaKaoMap
          latitude={Number(expoDetail.y)}
          longitude={Number(expoDetail.x)}
        />
      </Card>
    </div>
  );
};

export default ExpoDetailLayout;
