'use client';

import { useState } from 'react';
import { TextButton } from '@/shared/ui';
import { formatKoreanDateRange } from '../../lib/formatKoreanDateRange';

interface ExpoStandard {
  title: string;
  startedAt: string;
  endedAt: string;
}

interface Props {
  data: ExpoStandard[];
  title: string;
}

/** 처음에 보이는 개수. 나머지는 '더 보기'로 펼친다 (장소 등 아래 정보가 너무 멀어지지 않게) */
const VISIBLE_COUNT = 5;

/** 프로그램 한 묶음 (참가자 프로그램 · 필수 연수 · 연수) */
const ContentListText = ({ data, title }: Props) => {
  const validData = data || [];
  const [isExpanded, setIsExpanded] = useState(false);
  const hidden = validData.length - VISIBLE_COUNT;
  const shown = isExpanded ? validData : validData.slice(0, VISIBLE_COUNT);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-8">
        <h3 className="text-body1 font-bold text-neutral-primary">{title}</h3>
        <span className="text-label1 font-medium text-neutral-tertiary">
          {validData.length}개
        </span>
      </div>
      <ul className="flex flex-col divide-y-1 divide-solid divide-neutral-tertiary rounded-12 border-1 border-solid border-neutral-tertiary">
        {shown.map((item, index) => (
          <li
            key={index}
            className="flex items-center justify-between gap-16 px-16 py-12 mobile:flex-col mobile:items-start mobile:gap-2"
          >
            <span className="min-w-0 break-keep text-label1 font-medium text-neutral-primary">
              {item.title}
            </span>
            <span className="shrink-0 text-label2 font-regular text-neutral-tertiary">
              {formatKoreanDateRange(item.startedAt, item.endedAt)}
            </span>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <TextButton
          color="assistive"
          size="small"
          trailingIcon={isExpanded ? 'chevronUpSmall' : 'chevronDownSmall'}
          aria-expanded={isExpanded}
          className="self-start"
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? '접기' : `${hidden}개 더 보기`}
        </TextButton>
      )}
    </div>
  );
};

export default ContentListText;
