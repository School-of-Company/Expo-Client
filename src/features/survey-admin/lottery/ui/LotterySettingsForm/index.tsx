'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  useSurveyLotteryQuery,
  useUpdateSurveyLotteryMutation,
} from '@/entities/survey';
import { withLoading } from '@/shared/hocs';
import {
  Badge,
  Button,
  Card,
  Icon,
  QueryError,
  SectionHeader,
  ToggleButton,
} from '@/shared/ui';
import {
  MAX_LOTTERY_NUMBERS,
  parseLotteryNumbers,
} from '../../model/parseLotteryNumbers';

const LotterySettingsForm = ({ expoId }: { expoId: string }) => {
  const { data, isLoading, error, refetch } = useSurveyLotteryQuery(expoId);
  const { mutate, isPending } = useUpdateSurveyLotteryMutation(expoId);
  const [enabled, setEnabled] = useState(false);
  const [numbersInput, setNumbersInput] = useState('');
  const [surveyUrl, setSurveyUrl] = useState('');
  /** 마지막으로 입력 칸에 넣은 서버 설정. 고친 뒤 서버 설정이 이와 달라지면 알린다 */
  const [syncedKey, setSyncedKey] = useState<string | null>(null);
  const [isEdited, setIsEdited] = useState(false);

  // 재조회는 응답 순번(currentSequence)이 바뀔 때마다 새 data 를 준다. 설정 값이 바뀌었고 고치는 중이 아닐 때만 입력 칸을 맞춘다.
  // 저장에 성공하면 서버 응답이 캐시에 들어가므로 isEdited 를 풀면 저장한 값으로 맞춰진다
  const serverEnabled = data?.enabled;
  const serverNumbers = data?.numbers.join(', ');
  const serverKey =
    serverNumbers === undefined ? null : `${serverEnabled}|${serverNumbers}`;
  useEffect(() => {
    if (serverKey === null || isEdited) return;
    setEnabled(!!serverEnabled);
    setNumbersInput(serverNumbers ?? '');
    setSyncedKey(serverKey);
  }, [serverKey, serverEnabled, serverNumbers, isEdited]);
  const isChangedElsewhere = isEdited && serverKey !== syncedKey;

  const changeEnabled = (value: boolean) => {
    setIsEdited(true);
    setEnabled(value);
  };
  const changeNumbers = (value: string) => {
    setIsEdited(true);
    setNumbersInput(value);
  };

  useEffect(() => {
    setSurveyUrl(`${window.location.origin}/survey/${expoId}`);
  }, [expoId]);

  const parsed = parseLotteryNumbers(numbersInput);
  const currentSequence = data?.currentSequence ?? 0;
  // 이미 지나간 순번은 다시 오지 않아 당첨이 나지 않는다
  const passedNumbers =
    parsed.numbers?.filter((number) => number <= currentSequence) ?? [];

  const handleSave = () => {
    if (!parsed.numbers) return;
    mutate(
      { enabled, numbers: parsed.numbers },
      {
        onSuccess: () => {
          setIsEdited(false);
          toast.success('경품 추첨 설정을 저장했습니다.');
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  const copySurveyUrl = () => {
    navigator.clipboard
      .writeText(surveyUrl)
      .then(() => toast.success('URL이 클립보드에 복사되었습니다.'))
      .catch(() => toast.error('URL 복사에 실패했습니다. 다시 시도해주세요.'));
  };

  if (error) {
    return (
      <Card>
        <QueryError message={error.message} onRetry={() => refetch()} />
      </Card>
    );
  }

  return withLoading({
    isLoading,
    children: (
      <div className="flex w-full flex-col gap-16">
        <SectionHeader
          title="경품 추첨 설정"
          description="참가자 만족도 조사(공개 링크)에 응답한 순서가 당첨 번호와 같으면 그 응답이 당첨됩니다. 켜져 있는 동안 박람회 기간 내내 진행합니다."
          className="mb-8"
        />

        <div className="grid grid-cols-2 gap-16 mobile:grid-cols-1">
          <Card as="section" className="flex flex-col gap-12">
            <div className="flex items-center justify-between gap-12">
              <h3 className="text-body1 font-bold text-neutral-primary">
                경품 추첨
              </h3>
              <div className="flex items-center gap-8">
                <Badge tone={enabled ? 'brand' : 'neutral'}>
                  {enabled ? '켜짐' : '꺼짐'}
                </Badge>
                <ToggleButton
                  label="경품 추첨"
                  value={enabled}
                  onChange={changeEnabled}
                />
              </div>
            </div>
            <p className="break-keep text-label1 font-regular text-neutral-tertiary">
              켜면 설문 화면에 행운 이벤트 안내와 전화번호 입력(선택)이
              보입니다. 진행 중에 끄면 추첨만 멈추고 그동안의 응답과 당첨 기록은
              그대로 보존됩니다. 다시 켜면 순번을 이어서 셉니다.
            </p>
          </Card>

          <Card as="section" className="flex flex-col gap-8">
            <h3 className="text-label1 font-medium text-neutral-tertiary">
              현재 순번
            </h3>
            <p className="text-title2 font-bold text-brand">
              {currentSequence}번째 응답
            </p>
            <p className="break-keep text-caption1 font-regular text-neutral-tertiary">
              추첨이 켜져 있는 동안 받은 응답 수입니다. 다음 응답이{' '}
              {currentSequence + 1}번째가 됩니다.
            </p>
          </Card>
        </div>

        <Card as="section" className="flex flex-col gap-20">
          <div className="flex flex-col gap-8">
            <label
              htmlFor="lottery-numbers"
              className="text-label1 font-bold text-neutral-secondary"
            >
              당첨 번호
            </label>
            <textarea
              id="lottery-numbers"
              rows={4}
              value={numbersInput}
              onChange={(e) => changeNumbers(e.target.value)}
              placeholder="예: 10, 50, 100"
              className={`w-full resize-none rounded-14 border-1 border-solid bg-neutral-primary px-14 py-12 text-body2-reading font-regular text-neutral-primary outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-neutral-quaternary ${
                parsed.numbers
                  ? 'border-neutral-secondary hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring'
                  : 'border-negative focus:shadow-ring-negative'
              }`}
            />
            {parsed.numbers ? (
              <p className="break-keep text-label2 font-regular text-neutral-tertiary">
                쉼표나 줄바꿈으로 구분해 1 이상의 정수를 최대{' '}
                {MAX_LOTTERY_NUMBERS}개 입력합니다(현재 {parsed.numbers.length}
                개). 비워 두면 추첨하지 않습니다.
              </p>
            ) : (
              <p className="flex items-start gap-4 text-label2 font-regular text-negative">
                <Icon
                  name="circleExclamationFill"
                  size={16}
                  className="mt-2 shrink-0"
                />
                {parsed.error}
              </p>
            )}
            {passedNumbers.length > 0 && (
              <p className="flex items-start gap-4 break-keep text-label2 font-regular text-negative">
                <Icon
                  name="circleExclamationFill"
                  size={16}
                  className="mt-2 shrink-0"
                />
                {passedNumbers.join(', ')}번은 이미 지나간 순번이라 당첨이 나지
                않습니다.
              </p>
            )}
          </div>

          {isChangedElsewhere && (
            <p
              role="status"
              className="flex items-start gap-8 break-keep rounded-12 bg-neutral-secondary px-16 py-12 text-label1 font-medium text-neutral-secondary"
            >
              <Icon
                name="circleExclamationFill"
                size={18}
                className="mt-2 shrink-0 text-negative"
              />
              고치는 동안 다른 곳에서 설정이 바뀌었습니다. 저장하면 지금 입력한
              값으로 덮어씁니다. 서버 값을 보려면 새로고침하세요.
            </p>
          )}

          <div className="flex justify-end">
            <Button
              fullWidth={false}
              className="min-w-[160px] mobile:w-full"
              onClick={handleSave}
              disabled={isPending || !!parsed.error}
            >
              {isPending ? '저장 중...' : '저장하기'}
            </Button>
          </div>
        </Card>

        <Card as="section" className="flex flex-col gap-12">
          <h3 className="text-body1 font-bold text-neutral-primary">
            만족도 조사 링크
          </h3>
          <div className="flex items-center gap-8 mobile:flex-col mobile:items-stretch">
            <p className="flex min-h-48 min-w-0 flex-1 items-center break-all rounded-14 bg-neutral-secondary px-14 py-12 text-label1 font-regular text-neutral-secondary">
              {surveyUrl}
            </p>
            <Button
              appearance="outlined"
              color="assistive"
              fullWidth={false}
              leadingIcon="copy"
              onClick={copySurveyUrl}
            >
              링크 복사
            </Button>
          </div>
        </Card>
      </div>
    ),
  });
};

export default LotterySettingsForm;
