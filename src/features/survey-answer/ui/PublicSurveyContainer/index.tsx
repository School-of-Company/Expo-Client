'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { PrivacyConsent } from '@/entities/application';
import { DropdownField, Occupation, OCCUPATION_OPTIONS } from '@/entities/form';
import {
  PublicSurveyAnswerResponseDto,
  submitPublicSurveyAnswer,
  usePublicSurveyQuery,
} from '@/entities/survey';
import { buildSurveyAnswers } from '@/features/application/lib/process/buildSurveyAnswers';
import { adaptDynamicFormToSchema } from '@/features/form/common/lib/formAdapter';
import { FormValues as RendererFormValues } from '@/features/form/renderer/lib/visibilityEngine';
import { FormRenderer } from '@/features/form/renderer/ui';
import { withLoading } from '@/shared/hocs';
import {
  Button,
  Card,
  DetailHeader,
  EmptyState,
  Icon,
  Input,
} from '@/shared/ui';
import {
  clearGiftToken,
  loadGiftToken,
  saveGiftToken,
} from '../../lib/giftPickup';
import SurveyGiftPickup, { GIFT_NOTICE } from '../SurveyGiftPickup';
import SurveySubmitted from '../SurveySubmitted';

const occupationOptions = OCCUPATION_OPTIONS.map(({ key, label }) => ({
  id: key,
  label,
  value: key,
}));

// 서버와 같은 규칙: 하이픈·공백을 지운 뒤 01로 시작하는 10~11자리
const normalizePhoneNumber = (value: string) => value.replace(/[\s-]/g, '');
const isValidPhoneNumber = (value: string) => /^01\d{8,9}$/.test(value);

/** 공개 링크 설문. 응답자가 익명이라 직업만 받고, 경품 추첨이 켜진 설문에서만 전화번호를 선택으로 받는다. */
const PublicSurveyContainer = ({ expoId }: { expoId: string }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [result, setResult] = useState<PublicSurveyAnswerResponseDto | null>(
    null,
  );
  // 기념품 수령 토큰. 서버가 제출 응답으로 한 번만 주므로 이 브라우저에 박람회별로 저장해 두고,
  // 나갔다 들어와도 서버 상태(수령 여부)를 다시 받아 보여 준다. undefined 는 아직 읽기 전이다
  const [giftToken, setGiftToken] = useState<string | null | undefined>(
    undefined,
  );
  useEffect(() => setGiftToken(loadGiftToken(expoId)), [expoId]);
  const { data, isLoading, error } = usePublicSurveyQuery(expoId);

  const formSchema = useMemo(
    () =>
      data &&
      adaptDynamicFormToSchema(data.dynamicSurveyResponseDto ?? [], data.title),
    [data],
  );

  const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);
  const lotteryPhoneNumber =
    data?.lotteryEnabled && normalizedPhoneNumber
      ? normalizedPhoneNumber
      : undefined;

  const onSubmit = async ({
    occupation,
    privacyConsent,
    ...values
  }: RendererFormValues & { privacyConsent?: boolean }) => {
    if (!data) return;
    if (lotteryPhoneNumber) {
      if (!isValidPhoneNumber(lotteryPhoneNumber)) {
        toast.error('전화번호 형식을 확인해 주세요.');
        return;
      }
      if (!privacyConsent) {
        toast.error('전화번호를 입력하려면 개인정보 수집에 동의해 주세요.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const answerResult = await submitPublicSurveyAnswer(expoId, {
        answers: buildSurveyAnswers(
          values,
          data.dynamicSurveyResponseDto ?? [],
        ),
        occupation: occupation as Occupation,
        ...(lotteryPhoneNumber && {
          phoneNumber: lotteryPhoneNumber,
          personalInformationStatus: true,
        }),
      });
      // 제출에 성공한 응답에만 토큰이 온다. 없으면(구버전 서버) 확인할 수 없으므로 안내만 보인다
      if (answerResult.giftToken) {
        saveGiftToken(expoId, answerResult.giftToken);
        setGiftToken(answerResult.giftToken);
      }
      setResult(answerResult);
      window.scrollTo({ top: 0 });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '설문 제출 실패');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto flex w-full max-w-[640px] flex-1 items-center justify-center">
        <EmptyState icon="circleExclamation" title={error.message} />
      </div>
    );
  }

  // 방금 제출했거나(result), 전에 제출해 토큰을 저장해 둔 경우(giftToken) 수령 화면을 보인다.
  // 토큰이 없다고 설문을 자동으로 다시 제출하지 않는다(수령권을 새로 만들지 않기 위해)
  if (result || giftToken) {
    return (
      <SurveySubmitted>
        {giftToken ? (
          <SurveyGiftPickup
            expoId={expoId}
            token={giftToken}
            onTokenInvalid={() => {
              clearGiftToken(expoId);
              setGiftToken(null);
              setResult(null);
            }}
          />
        ) : (
          <p className="w-full break-keep rounded-16 bg-neutral-secondary px-20 py-16 text-center text-body1 font-bold text-neutral-primary">
            {GIFT_NOTICE}
          </p>
        )}
        {result?.won && (
          <div className="flex w-full flex-col items-center gap-8 rounded-16 border-1 border-solid border-brand-primary bg-brand-subtle p-24 text-center">
            <Icon name="trophyFill" size={32} className="text-brand" />
            <p className="break-keep text-center text-headline1 font-bold text-brand">
              축하합니다. 경품에 당첨되었습니다.
            </p>
            <p className="break-keep text-center text-body1 font-regular text-neutral-tertiary">
              {lotteryPhoneNumber
                ? '입력하신 번호로 안내 문자를 보내 드립니다. 이 화면도 함께 보관해 주세요.'
                : '이 화면을 현장 운영 요원에게 보여 주세요.'}
            </p>
          </div>
        )}
      </SurveySubmitted>
    );
  }

  return withLoading({
    isLoading,
    children: (
      <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-24 pb-[120px] pt-24 mobile:pt-16">
        <DetailHeader headerTitle="만족도 조사" />

        {formSchema && (
          <FormRenderer
            schema={formSchema}
            onSubmit={onSubmit}
            renderFooter={(methods) => (
              <div className="flex flex-col gap-16">
                <Card className="flex flex-col gap-16">
                  <p className="text-headline1 font-bold text-neutral-primary">
                    직업
                    <span className="ml-2 text-negative" aria-hidden>
                      *
                    </span>
                  </p>
                  <DropdownField
                    name="occupation"
                    options={occupationOptions}
                    required
                    register={methods.register}
                    setValue={methods.setValue}
                    watch={methods.watch}
                  />
                </Card>
                {data?.lotteryEnabled && (
                  <Card className="flex flex-col gap-16">
                    <div className="flex flex-col gap-4">
                      <p className="flex items-center gap-6 text-headline1 font-bold text-neutral-primary">
                        <Icon name="trophy" size={20} className="text-brand" />
                        행운 이벤트
                      </p>
                      <p className="break-keep text-label1 font-regular text-neutral-tertiary">
                        행운 이벤트에 참여하려면 전화번호를 입력해 주세요.
                        입력은 선택이며, 당첨되면 입력하신 번호로 안내 문자를
                        보내 드립니다.
                      </p>
                    </div>
                    <Input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="01012345678"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                    {lotteryPhoneNumber && (
                      <PrivacyConsent
                        content={data.informationText ?? ''}
                        watch={methods.watch}
                        setValue={methods.setValue}
                      />
                    )}
                  </Card>
                )}
                {/* 제출 버튼은 화면 아래 Action Area 에 고정한다 */}
                <div className="fixed inset-x-0 bottom-0 z-10 border-t-1 border-solid border-neutral-tertiary bg-background-primary px-20 pb-[max(16px,env(safe-area-inset-bottom))] pt-12">
                  <div className="mx-auto w-full max-w-[640px]">
                    <Button disabled={isSubmitting} type="submit">
                      {isSubmitting ? '제출 중...' : '제출하기'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          />
        )}
      </div>
    ),
  });
};

export default PublicSurveyContainer;
