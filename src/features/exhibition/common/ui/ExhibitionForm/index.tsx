'use client';

import { format } from 'date-fns';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FieldErrors, useFieldArray, useForm } from 'react-hook-form';
import { ImageInput } from '@/entities/exhibition';
import TrainingModule, {
  getProgramSectionId,
} from '@/entities/exhibition/ui/TrainingModule';
import { useAddressSearch } from '@/features/exhibition/common/hooks/useAddressSearch';
import {
  clearExhibitionDraft,
  useExhibitionDraft,
} from '@/features/exhibition/common/model/useExhibitionDraft';
import { getPolicyProgramTypes } from '@/features/exhibition/create/lib/programPolicy';
import {
  createRegistrationDrafts,
  getRegistrationProblem,
  REGISTRATION_PARTICIPANTS,
} from '@/features/exhibition/create/lib/registrationForm';
import RegistrationFormsStep from '@/features/exhibition/create/ui/RegistrationFormsStep';
import { validateProgramForm } from '@/features/form/program';
import { FormBuilder } from '@/features/form-builder';
import { handleFormErrors, useLeaveConfirm } from '@/shared/model';
import { showError } from '@/shared/model';
import {
  ExhibitionFormData,
  MutationType,
} from '@/shared/types/exhibition/type';
import {
  Button,
  Card,
  EmptyState,
  FormField,
  Icon,
  Input,
  SectionHeader,
} from '@/shared/ui';
import SelectDateInput from '@/shared/ui/SelectDateInput';
import TextArea from '@/shared/ui/TextArea';
import CreateStepNav from '../CreateStepNav';
import CreateSummary from '../CreateSummary';
import ResetDraftButton from '../ResetDraftButton';

/**
 * 생성 화면은 한 화면에 다 보이면 복잡해서 단계로 나눠 보여 준다. 값은 한 폼에 모아 두고 마지막 단계에서 한 번에 저장한다.
 * 수정 화면은 지금처럼 한 화면에 다 보인다
 */
const STEPS: { title: string; fields: (keyof ExhibitionFormData)[] }[] = [
  { title: '기본 정보', fields: ['image', 'title', 'introduction'] },
  {
    title: '기간·장소',
    fields: ['startedDay', 'finishedDay', 'address', 'location'],
  },
  { title: '프로그램', fields: ['trainings', 'standard'] },
  { title: '등록 폼', fields: ['registrationForms'] },
  { title: '신청 폼', fields: ['programForms'] },
  {
    title: '사전등록 정원',
    fields: ['preregisterTeacherCapacity', 'preregisterNonTeacherCapacity'],
  },
];

const PROGRAM_FORM_LABEL = {
  STANDARD: '참가자 프로그램 신청 폼',
  TRAINING: '연수 신청 폼',
} as const;

const pickErrors = (
  errors: FieldErrors<ExhibitionFormData>,
  fields: (keyof ExhibitionFormData)[],
) =>
  Object.fromEntries(
    fields.filter((f) => errors[f]).map((f) => [f, errors[f]]),
  ) as FieldErrors<ExhibitionFormData>;

const ExhibitionForm = ({
  defaultValues = {},
  mutation,
}: {
  defaultValues?: Partial<ExhibitionFormData>;
  mutation: MutationType;
}) => {
  const [initialValues] = useState<ExhibitionFormData>(() => ({
    title: '',
    introduction: '',
    startedDay: '',
    finishedDay: '',
    image: '',
    address: '',
    location: '',
    trainings: [],
    standard: [],
    preregisterTeacherCapacity: '',
    preregisterNonTeacherCapacity: '',
    programForms: {
      STANDARD: { informationText: '', dynamicForm: [] },
      TRAINING: { informationText: '', dynamicForm: [] },
    },
    registrationForms: createRegistrationDrafts(),
    ...defaultValues,
  }));
  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    clearErrors,
    formState: { isDirty, errors },
  } = useForm<ExhibitionFormData>({ defaultValues: initialValues });
  const errorText = (field: keyof ExhibitionFormData) =>
    errors[field]?.message as string | undefined;
  const pathname = usePathname();
  const isEditMode = pathname.split('/').includes('edit');
  const [step, setStep] = useState(0);
  // 가 본 가장 뒤 단계. 앞 단계를 보러 갔다가 다시 돌아올 수 있게 여기까지는 탭으로 오간다
  const [maxStep, setMaxStep] = useState(0);
  useEffect(() => {
    setMaxStep((current) => Math.max(current, step));
  }, [step]);
  // 생성 화면만 자동 저장한다. 수정 화면은 서버 값이 기준이다
  const draft = useExhibitionDraft({
    enabled: !isEditMode,
    step,
    setStep,
    maxStep,
    setMaxStep,
    watch,
    reset,
    defaultValues: initialValues,
  });
  // 자동 저장되는 생성 화면은 나가도 이어 쓸 수 있으므로 묻지 않는다. 저장에 성공한 뒤에도 묻지 않는다
  useLeaveConfirm(isEditMode && isDirty && !mutation.isSuccess);
  useEffect(() => {
    if (!isEditMode && mutation.isSuccess) clearExhibitionDraft();
  }, [isEditMode, mutation.isSuccess]);
  const isLastStep = isEditMode || step === STEPS.length - 1;
  // 수정 화면은 모든 단계를 한 번에 보여 준다
  const isStepVisible = (index: number) => isEditMode || step === index;
  // 긴 단계에서 '다음'을 누르면 아래쪽에 머물러 새 단계 제목이 안 보이므로 맨 위로 올린다
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const onSubmit = (data: ExhibitionFormData) => {
    mutation.mutate(data);
  };

  // 접힌 섹션 안에서 검증이 걸리면 어디가 문제인지 보이지 않으므로 펼쳐 준다
  const openProgramSections = (errors: FieldErrors<ExhibitionFormData>) =>
    (['trainings', 'standard'] as const).forEach((fieldName) => {
      if (!errors[fieldName]) return;
      const section = document.getElementById(getProgramSectionId(fieldName));
      if (section instanceof HTMLDetailsElement) section.open = true;
    });

  const onInvalid = (errors: FieldErrors<ExhibitionFormData>) => {
    // 마지막 단계에서 앞 단계 값이 비어 있으면 그 단계로 돌아가 보여 준다
    const errorStep = STEPS.findIndex(
      ({ fields }) => Object.keys(pickErrors(errors, fields)).length > 0,
    );
    if (!isEditMode && errorStep >= 0) setStep(errorStep);
    openProgramSections(errors);
    handleFormErrors(errors, showError);
  };

  // 다음 단계로 넘어가기 전에 이번 단계 칸만 확인한다. 다른 단계의 빈 칸은 그 단계에서 알려 준다
  const goNext = handleSubmit(
    () => setStep((current) => current + 1),
    (errors) => {
      const stepErrors = pickErrors(errors, STEPS[step].fields);
      // 폼 전체를 검사하므로 아직 가지 않은 단계 칸까지 빨갛게 표시된다. 이번 단계 밖의 오류는 지운다
      const otherFields = STEPS.flatMap(({ fields }) => fields).filter(
        (field) => !STEPS[step].fields.includes(field),
      );
      clearErrors(otherFields);
      if (Object.keys(stepErrors).length === 0) {
        setStep((current) => current + 1);
        return;
      }
      openProgramSections(stepErrors);
      handleFormErrors(stepErrors, showError);
    },
  );

  const policyProgramTypes = getPolicyProgramTypes({
    standard: watch('standard'),
    trainings: watch('trainings'),
  });

  const { openAddressSearch } = useAddressSearch(setValue);

  // 폼 질문 목록도 배열이라 이름을 좁혀 두지 않으면 회차 목록 타입이 넓어진다
  const trainingFields = useFieldArray<
    ExhibitionFormData,
    'trainings' | 'standard'
  >({
    control,
    name: 'trainings',
  });

  const standardFields = useFieldArray<
    ExhibitionFormData,
    'trainings' | 'standard'
  >({
    control,
    name: 'standard',
  });

  // 온라인 신청을 받는 구분의 폼만 검사한다. 수정 화면은 신청 설정을 일정 관리에서 한다
  register('registrationForms', {
    validate: (forms) =>
      isEditMode ||
      REGISTRATION_PARTICIPANTS.map((participant) =>
        getRegistrationProblem(participant, forms[participant]),
      ).find(Boolean) ||
      true,
  });
  register('programForms', {
    validate: (forms, values) => {
      if (isEditMode) return true;
      const problems = getPolicyProgramTypes(values).flatMap((programType) =>
        validateProgramForm(forms[programType].dynamicForm).map(
          (problem) => `${PROGRAM_FORM_LABEL[programType]}: ${problem}`,
        ),
      );
      return problems.length === 0 || problems.join('\n');
    },
  });
  register('startedDay', { required: '박람회 시작 일과 시간을 입력해주세요.' });
  register('finishedDay', {
    required: '박람회 종료 일과 시간을 입력해주세요.',
    // 하루짜리 박람회가 있어 같은 날은 받는다. 수정 화면 기본값에 시각이 붙어 와도 날짜로만 비교한다
    validate: (finishedDay, { startedDay }) =>
      !startedDay ||
      !finishedDay ||
      finishedDay.slice(0, 10) >= startedDay.slice(0, 10) ||
      '박람회 종료일은 시작일보다 빠를 수 없습니다.',
  });

  const renderSteps = () => (
    <div className="flex min-w-0 flex-col gap-16">
      {/* 단계를 넘어가도 입력 칸이 사라지지 않게 숨기기만 한다(사진 미리보기 등이 유지된다). hidden 이 먹도록 display 클래스는 붙이지 않는다 */}
      <div hidden={!isStepVisible(0)}>
        <Card className="space-y-24">
          <SectionHeader title={STEPS[0].title} />
          <FormField label="사진 등록" required error={errorText('image')}>
            <ImageInput
              register={register('image', { required: '사진을 등록해주세요.' })}
              setValue={setValue}
              id="imageUpload"
              defaultImage={defaultValues.image}
              error={!!errors.image}
            />
          </FormField>
          <FormField label="제목" required error={errorText('title')}>
            <Input
              {...register('title', { required: '제목을 입력해주세요.' })}
              type="text"
              placeholder="제목을 입력해주세요."
              error={!!errors.title}
            />
          </FormField>
          <TextArea
            title="초대의 글"
            placeholder="참가자에게 보여 줄 박람회 소개를 작성해주세요."
            maxLength={1000}
            registration={register('introduction', {
              required: '초대의 글을 입력해주세요.',
            })}
            row={4}
            value={watch('introduction')}
            required
            error={errorText('introduction')}
          />
        </Card>
      </div>
      <div hidden={!isStepVisible(1)}>
        <Card className="space-y-24">
          <SectionHeader title={STEPS[1].title} />
          <FormField
            label="박람회 기간"
            required
            description="하루짜리 박람회는 시작일과 종료일을 같게 고르세요."
            error={errorText('startedDay') ?? errorText('finishedDay')}
          >
            <div className="grid grid-cols-2 gap-12 mobile:grid-cols-1">
              <SelectDateInput
                value={
                  watch('startedDay') ? new Date(watch('startedDay')) : null
                }
                onChange={(date) => {
                  setValue(
                    'startedDay',
                    date ? format(date, 'yyyy-MM-dd') : '',
                    { shouldDirty: true },
                  );
                  // setValue 는 다시 검사하지 않으므로 고친 뒤에도 남는 기간 오류를 지운다
                  clearErrors(['startedDay', 'finishedDay']);
                }}
                placeholder="시작일"
                ariaLabel="박람회 시작일"
              />
              <SelectDateInput
                value={
                  watch('finishedDay') ? new Date(watch('finishedDay')) : null
                }
                onChange={(date) => {
                  setValue(
                    'finishedDay',
                    date ? format(date, 'yyyy-MM-dd') : '',
                    { shouldDirty: true },
                  );
                  // setValue 는 다시 검사하지 않으므로 고친 뒤에도 남는 기간 오류를 지운다
                  clearErrors(['startedDay', 'finishedDay']);
                }}
                placeholder="종료일"
                ariaLabel="박람회 종료일"
              />
            </div>
          </FormField>
          <FormField
            label="장소"
            required
            description="주소는 검색해서 고르고, 건물·호실 같은 상세주소는 직접 입력하세요."
            error={errorText('address') ?? errorText('location')}
          >
            <div className="flex flex-col gap-8">
              <Input
                {...register('address', {
                  required: '장소를 입력해주세요.',
                })}
                type="text"
                placeholder="주소 검색으로 장소를 찾아주세요."
                leading={<Icon name="location" size={20} />}
                // 직접 입력은 막고 검색 결과만 넣는다. 칸을 누르거나 Enter·Space 로도 검색이 열린다
                onClick={openAddressSearch}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openAddressSearch();
                  }
                }}
                readOnly
                error={!!errors.address}
                icon={<Icon name="search" size={20} />}
                iconLabel="주소 검색"
                onIconClick={openAddressSearch}
              />
              <Input
                {...register('location', {
                  required: '상세주소를 입력해주세요',
                })}
                type="text"
                placeholder="상세주소를 입력해주세요. (예: 코엑스 C홀)"
                aria-label="상세주소"
                error={!!errors.location}
              />
            </div>
          </FormField>
        </Card>
      </div>
      <div hidden={!isStepVisible(2)}>
        <Card className="space-y-20">
          <SectionHeader title={STEPS[2].title} />
          <div className="space-y-12">
            <TrainingModule
              title="연수 프로그램"
              fields={trainingFields.fields}
              append={trainingFields.append}
              remove={trainingFields.remove}
              register={register}
              setValue={setValue}
              watch={watch}
              fieldName="trainings"
              withPolicy={!isEditMode}
            />
            <TrainingModule
              title="참가자 프로그램"
              fields={standardFields.fields}
              append={standardFields.append}
              remove={standardFields.remove}
              register={register}
              setValue={setValue}
              watch={watch}
              fieldName="standard"
              withPolicy={!isEditMode}
            />
          </div>
        </Card>
      </div>
      {!isEditMode && (
        <div hidden={!isStepVisible(3)} className="space-y-16">
          <RegistrationFormsStep
            register={register}
            watch={watch}
            setValue={setValue}
          />
        </div>
      )}
      {!isEditMode && (
        <div hidden={!isStepVisible(4)} className="space-y-16">
          {policyProgramTypes.length === 0 ? (
            <Card>
              <EmptyState
                icon="documentText"
                title="온라인 신청을 받는 회차가 없습니다."
                description="신청 폼은 온라인 신청을 받는 프로그램 회차에만 필요합니다. 필요하면 프로그램 단계에서 회차의 '수정'을 눌러 온라인 신청 받기를 켜세요. 없으면 이 단계는 건너뛰어도 됩니다."
                className="py-40"
                action={
                  <Button
                    appearance="outlined"
                    color="assistive"
                    size="medium"
                    fullWidth={false}
                    leadingIcon="chevronLeft"
                    onClick={() => setStep(2)}
                  >
                    프로그램 단계로 가기
                  </Button>
                }
              />
            </Card>
          ) : (
            policyProgramTypes.map((programType) => (
              <Card key={programType} className="space-y-24">
                <SectionHeader title={PROGRAM_FORM_LABEL[programType]} />
                <TextArea
                  title="안내 문구"
                  placeholder="신청자에게 보여 줄 안내 문구를 입력해주세요."
                  maxLength={500}
                  registration={register(
                    `programForms.${programType}.informationText`,
                  )}
                  row={1}
                  value={watch(`programForms.${programType}.informationText`)}
                />
                <FormBuilder
                  variant="program"
                  value={watch(`programForms.${programType}.dynamicForm`)}
                  onChange={(dynamicForm) =>
                    setValue(
                      `programForms.${programType}.dynamicForm`,
                      dynamicForm,
                      { shouldDirty: true },
                    )
                  }
                />
              </Card>
            ))
          )}
        </div>
      )}
      <div hidden={!isStepVisible(5)} className="space-y-16">
        <Card className="space-y-20">
          <SectionHeader
            title="사전등록 회차별 정원 기본값"
            // 수정 화면에서는 값을 바꿔도 기존 회차 정원이 그대로라 안내를 남긴다
            description={
              isEditMode
                ? '새 사전등록 회차의 정원 초기값입니다. 이미 만든 회차의 정원은 바뀌지 않습니다. 비워 두면 회차마다 직접 입력합니다.'
                : '사전등록 회차를 만들 때 처음 채워 둘 정원입니다. 선택 사항이며, 비워 두면 회차마다 직접 입력합니다.'
            }
          />
          <div className="grid grid-cols-2 gap-12 mobile:grid-cols-1">
            {(
              [
                ['preregisterTeacherCapacity', '교사·예비교사 정원'],
                ['preregisterNonTeacherCapacity', '그 외 대상 정원'],
              ] as const
            ).map(([field, label]) => (
              <FormField key={field} label={label} error={errorText(field)}>
                <Input
                  {...register(field, {
                    setValueAs: (v) => (v === '' ? '' : Number(v)),
                    validate: (v) =>
                      v === '' ||
                      (Number.isInteger(v) && Number(v) >= 0) ||
                      '정원은 0 이상의 정수로 입력해주세요.',
                  })}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  placeholder="비워 두면 직접 입력"
                  trailing="명"
                  error={!!errors[field]}
                  // 숫자 칸 위에서 휠을 굴려 값이 바뀌지 않게 한다
                  onWheel={(event) => event.currentTarget.blur()}
                />
              </FormField>
            ))}
          </div>
        </Card>
        {!isEditMode && (
          <CreateSummary
            values={watch()}
            programFormTypes={policyProgramTypes.map(
              (type) => PROGRAM_FORM_LABEL[type],
            )}
            onEdit={setStep}
          />
        )}
      </div>
      <div className="flex items-center justify-end gap-8 pt-8">
        {!isEditMode && step > 0 && (
          <Button
            appearance="outlined"
            color="assistive"
            fullWidth={false}
            leadingIcon="chevronLeft"
            onClick={() => setStep((current) => current - 1)}
            className="min-w-[140px] mobile:min-w-0 mobile:flex-1"
          >
            이전
          </Button>
        )}
        <Button
          type="submit"
          fullWidth={false}
          loading={mutation.isPending}
          disabled={mutation.isSuccess}
          trailingIcon={isLastStep ? undefined : 'chevronRight'}
          className="min-w-[140px] mobile:min-w-0 mobile:flex-1"
        >
          {isEditMode ? '확인' : isLastStep ? '박람회 생성' : '다음'}
        </Button>
      </div>
    </div>
  );

  return (
    <form
      // 입력 칸에서 엔터를 눌러도 마지막 단계 전에는 저장하지 않고 다음 단계로 넘어간다
      onSubmit={isLastStep ? handleSubmit(onSubmit, onInvalid) : goNext}
      method="POST"
      className="flex w-full flex-col"
    >
      {isEditMode ? (
        renderSteps()
      ) : (
        <div className="grid grid-cols-[220px_minmax(0,1fr)] items-start gap-24 tablet:grid-cols-1 tablet:gap-16">
          <aside className="sticky top-88 tablet:static">
            <CreateStepNav
              titles={STEPS.map(({ title }) => title)}
              step={step}
              maxStep={maxStep}
              onSelect={setStep}
              footer={
                draft.restored && (
                  <ResetDraftButton
                    onReset={() => {
                      // discard 가 값 · 단계 · 가 본 단계를 모두 지운다
                      draft.discard();
                      // 이 버튼이 사라지므로 확인창이 포커스를 돌려줄 곳이 없다. 첫 단계 버튼으로 옮긴다
                      requestAnimationFrame(() =>
                        document
                          .querySelector<HTMLElement>(
                            'ol[aria-label="박람회 생성 단계"] [aria-current="step"] button',
                          )
                          ?.focus(),
                      );
                    }}
                  />
                )
              }
            />
          </aside>
          {renderSteps()}
        </div>
      )}
    </form>
  );
};

export default ExhibitionForm;
