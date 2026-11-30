import { ReactNode } from 'react';
import { Icon } from '@/shared/ui';

/** 설문 제출 뒤 보여 주는 접수 완료 화면. 경품 당첨 안내 같은 추가 내용은 children으로 받는다. */
const SurveySubmitted = ({ children }: { children?: ReactNode }) => (
  <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center gap-24 py-40">
    <div className="flex flex-col items-center gap-20 text-center">
      <span className="flex h-80 w-80 items-center justify-center rounded-full bg-positive text-positive">
        <Icon name="circleCheckFill" size={48} />
      </span>
      <h1 className="break-keep text-title3 font-bold text-neutral-primary">
        만족도 조사 응답이 접수되었습니다.
      </h1>
    </div>
    {children}
  </div>
);

export default SurveySubmitted;
