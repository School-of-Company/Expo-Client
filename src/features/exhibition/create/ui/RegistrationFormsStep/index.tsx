'use client';

import {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form';
import { FormBuilder } from '@/features/form-builder';
import { DateTimeInput } from '@/features/registration/common';
import { ExhibitionFormData } from '@/shared/types/exhibition/type';
import { Card, FormField, SectionHeader, ToggleButton } from '@/shared/ui';
import TextArea from '@/shared/ui/TextArea';
import {
  REGISTRATION_LABEL,
  REGISTRATION_PARTICIPANTS,
} from '../../lib/registrationForm';

interface Props {
  register: UseFormRegister<ExhibitionFormData>;
  watch: UseFormWatch<ExhibitionFormData>;
  setValue: UseFormSetValue<ExhibitionFormData>;
}

/** 참여자군별 등록 폼. 이름·전화번호 등 필수 문항은 미리 넣어 두고 질문을 더할 수 있다 */
const RegistrationFormsStep = ({ register, watch, setValue }: Props) => (
  <>
    {REGISTRATION_PARTICIPANTS.map((participant) => {
      const path = `registrationForms.${participant}` as const;
      const draft = watch(path);
      const set = <K extends keyof typeof draft>(
        key: K,
        value: (typeof draft)[K],
      ) => setValue(`${path}.${key}`, value as never, { shouldDirty: true });
      return (
        <Card key={participant} className="flex flex-col gap-20">
          <SectionHeader
            title={REGISTRATION_LABEL[participant]}
            action={
              <div className="flex h-28 items-center">
                <ToggleButton
                  label={REGISTRATION_LABEL[participant]}
                  value={draft.enabled}
                  onChange={(enabled) => set('enabled', enabled)}
                />
              </div>
            }
          />
          {draft.enabled && (
            <div className="flex flex-col gap-24 border-t-1 border-solid border-neutral-tertiary pt-20">
              <div className="flex flex-wrap gap-8">
                {(
                  [
                    ['pre', '사전등록'],
                    ['field', '현장등록 (박람회 기간)'],
                  ] as const
                ).map(([key, text]) => (
                  <label
                    key={key}
                    className="interaction flex min-h-44 cursor-pointer items-center gap-8 rounded-12 border-1 border-solid border-neutral-secondary px-14 text-label1 font-medium text-neutral-primary transition-colors duration-150 has-[:checked]:border-brand-strong has-[:checked]:bg-brand-subtle has-[:checked]:text-brand has-[:focus-visible]:shadow-ring"
                  >
                    <input
                      type="checkbox"
                      checked={draft[key]}
                      onChange={(e) => set(key, e.target.checked)}
                      className="h-18 w-18 accent-brand"
                    />
                    {text}
                  </label>
                ))}
              </div>
              {draft.pre && (
                <div className="grid grid-cols-2 gap-12 mobile:grid-cols-1">
                  {(
                    [
                      ['사전등록 시작', 'preStartedAt'],
                      ['사전등록 마감', 'preEndedAt'],
                    ] as const
                  ).map(([text, key]) => (
                    <FormField key={key} label={text}>
                      <DateTimeInput
                        label={text}
                        value={draft[key]}
                        onChange={(value) => set(key, value)}
                      />
                    </FormField>
                  ))}
                </div>
              )}
              <TextArea
                title="개인정보 동의 안내문"
                placeholder="개인정보 동의 안내문을 입력해주세요."
                maxLength={2000}
                registration={register(`${path}.informationText`)}
                row={1}
                value={draft.informationText}
              />
              <FormBuilder
                value={draft.dynamicForm}
                onChange={(dynamicForm) => set('dynamicForm', dynamicForm)}
              />
            </div>
          )}
        </Card>
      );
    })}
  </>
);

export default RegistrationFormsStep;
