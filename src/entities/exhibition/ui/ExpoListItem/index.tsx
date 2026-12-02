'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import DefaultExpo from '@/shared/assets/png/DefaultExpo.png';
import { EXPO_MEMBER_ROLE_LABEL } from '@/shared/config';
import { isValidSrc } from '@/shared/model';
import { ExpoValid } from '@/shared/types/admin/type';
import { ExpoMemberRole } from '@/shared/types/exhibition/member/type';
import { Badge } from '@/shared/ui';

interface Props {
  id: string;
  coverImage: string | null;
  title: string;
  description: string;
  startedDay: string;
  finishedDay: string;
  /** 없으면(조회 전·실패) 표시하지 않는다 */
  formStatus?: ExpoValid;
  /** 조회 중이면 undefined, 실패하면 null */
  programFormCount?: number | null;
  /** 내 운영진 역할. 모르면 표시하지 않는다 */
  myRole?: ExpoMemberRole | null;
}

// 등록 폼·설문은 행사마다 필요한 것만 만든다. 미생성을 준비 미완료로 보이지 않게 있는 것만 센다
const REGISTRATION_FORM_ITEMS = [
  ['preStandardFormCreatedStatus', '사전'],
  ['siteStandardFormCreatedStatus', '현장'],
  ['traineeFormCreatedStatus', '연수'],
] as const;

const SURVEY_ITEMS = [
  ['standardSurveyCreatedStatus', '일반'],
  ['traineeSurveyCreatedStatus', '연수'],
] as const;

const createdNames = (
  items: typeof REGISTRATION_FORM_ITEMS | typeof SURVEY_ITEMS,
  status: ExpoValid,
) => items.filter(([key]) => status[key]).map(([, name]) => name);

/** 등록 폼 유형 · 프로그램 폼 수 · 설문 수 */
const FormStatus = ({
  status,
  programFormCount,
}: {
  status?: ExpoValid;
  programFormCount?: number | null;
}) => {
  const registration = status
    ? createdNames(REGISTRATION_FORM_ITEMS, status)
    : null;
  const surveys = status ? createdNames(SURVEY_ITEMS, status) : null;
  // 불러오는 중이거나 못 불러온 칸도 자리를 지켜 칸이 옮겨 다니지 않게 한다
  const items = [
    {
      label: '등록 폼',
      value: registration
        ? registration.length
          ? registration.join('·')
          : '없음'
        : '–',
    },
    {
      label: '프로그램 폼',
      value:
        programFormCount === null
          ? '확인 실패'
          : programFormCount === undefined
            ? '–'
            : `${programFormCount}개`,
    },
    { label: '설문', value: surveys ? `${surveys.length}개` : '–' },
  ];

  return (
    <dl className="grid grid-cols-3 border-t-1 border-solid border-neutral-tertiary">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={`flex flex-col gap-2 px-16 py-12 ${
            index > 0 ? 'border-l-1 border-solid border-neutral-tertiary' : ''
          }`}
        >
          <dt className="text-caption1 font-regular text-neutral-tertiary">
            {item.label}
          </dt>
          <dd className="truncate text-label1 font-bold text-neutral-primary">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

const formatDay = (day: string) => day.replaceAll('-', '.');

/** 오늘 기준 진행 상태. 날짜 문자열(YYYY-MM-DD)끼리 비교한다 */
const getPeriodStatus = (startedDay: string, finishedDay: string) => {
  const today = new Date().toLocaleDateString('sv-SE');
  if (today < startedDay) return { label: '예정', tone: 'cautionary' } as const;
  if (today > finishedDay) return { label: '종료', tone: 'neutral' } as const;
  return { label: '진행 중', tone: 'brand' } as const;
};

const ExpoListItem = ({
  id,
  coverImage,
  title,
  description,
  startedDay,
  finishedDay,
  formStatus,
  programFormCount,
  myRole,
}: Props) => {
  // 주소 형식이 맞아도 불러오지 못하면(권한·삭제 등) 기본 이미지로 바꾼다
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safeSrc =
    coverImage && isValidSrc(coverImage) && coverImage !== failedSrc
      ? coverImage
      : DefaultExpo;
  const period = getPeriodStatus(startedDay, finishedDay);

  return (
    <Link
      href={`/admin/exhibition/detail/${id}`}
      className="interaction-press group flex w-full flex-col overflow-hidden rounded-16 border-1 border-solid border-neutral-tertiary bg-neutral-primary transition-shadow duration-200 hover:shadow-medium focus-visible:shadow-ring"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-secondary">
        <Image
          src={safeSrc}
          onError={() => setFailedSrc(coverImage)}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 340px"
          className="object-cover"
        />
        <span className="absolute left-12 top-12 rounded-8 bg-static-white shadow-xsmall">
          <Badge tone={period.tone}>{period.label}</Badge>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-6 p-16">
        <p className="text-label2 font-medium text-neutral-tertiary">
          {formatDay(startedDay)} ~ {formatDay(finishedDay)}
          {myRole && (
            <span className="text-neutral-quaternary">
              {' '}
              · 내 역할 {EXPO_MEMBER_ROLE_LABEL[myRole]}
            </span>
          )}
        </p>
        <h2 className="line-clamp-1 text-headline1 font-bold text-neutral-primary">
          {title}
        </h2>
        <p className="line-clamp-2 min-h-40 whitespace-pre-line text-label1 font-regular text-neutral-tertiary">
          {description}
        </p>
      </div>

      <FormStatus status={formStatus} programFormCount={programFormCount} />
    </Link>
  );
};

export default ExpoListItem;
