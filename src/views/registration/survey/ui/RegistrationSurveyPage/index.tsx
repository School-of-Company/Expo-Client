'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { KeyboardEvent, Suspense } from 'react';
import { useRegistrationExpo } from '@/features/registration/common';
import { LotterySettingsForm, SurveyManager } from '@/features/survey-admin';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';
import {
  RegistrationPageHeader,
  RegistrationTabs,
} from '@/widgets/registration';

const VIEWS = [
  { value: 'survey', label: '만족도 조사' },
  { value: 'lottery', label: '경품 추첨' },
];

const PANEL_ID = 'survey-view-panel';

// 방향키는 포커스만 옮기고 전환은 Enter·Space 로 한다. 전환하면 저장 안 한 입력이 사라지기 때문이다
const moveTabFocus = (event: KeyboardEvent<HTMLDivElement>) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const tabs = Array.from(event.currentTarget.querySelectorAll('button'));
  const step = event.key === 'ArrowRight' ? 1 : -1;
  const current = tabs.indexOf(event.target as HTMLButtonElement);
  tabs[(current + step + tabs.length) % tabs.length].focus();
};

/** 만족도 조사 문항과 경품 추첨을 한 페이지에서 오간다 */
const SurveyViews = () => {
  const { expoId } = useRegistrationExpo();
  const router = useRouter();
  const view =
    useSearchParams().get('view') === 'lottery' ? 'lottery' : 'survey';

  return (
    <div className="mx-auto flex w-full max-w-[816px] flex-col">
      <RegistrationPageHeader
        title="만족도 조사"
        description="만족도 조사 문항을 고치고 응답자 경품 추첨을 설정하세요."
      />
      <div
        role="tablist"
        aria-label="만족도 조사 메뉴"
        onKeyDown={moveTabFocus}
        className="mb-24 flex gap-24 border-b-1 border-solid border-neutral-tertiary mobile:gap-20"
      >
        {VIEWS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            id={`survey-view-tab-${value}`}
            aria-controls={PANEL_ID}
            aria-selected={view === value}
            tabIndex={view === value ? 0 : -1}
            onClick={() =>
              router.replace(value === 'lottery' ? '?view=lottery' : '?')
            }
            className={`interaction-light h-48 border-b-2 border-solid px-2 text-body1 focus-visible:shadow-ring ${
              view === value
                ? 'border-brand font-bold text-neutral-primary'
                : 'border-transparent font-medium text-neutral-tertiary hover:text-neutral-secondary'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        id={PANEL_ID}
        role="tabpanel"
        aria-labelledby={`survey-view-tab-${view}`}
      >
        {view === 'lottery' ? (
          <LotterySettingsForm expoId={expoId} />
        ) : (
          <SurveyManager />
        )}
      </div>
    </div>
  );
};

const RegistrationSurveyPage = () => {
  return (
    <PageLayout
      header={
        <>
          <Header />
          <RegistrationTabs />
        </>
      }
    >
      <Suspense>
        <SurveyViews />
      </Suspense>
    </PageLayout>
  );
};

export default RegistrationSurveyPage;
