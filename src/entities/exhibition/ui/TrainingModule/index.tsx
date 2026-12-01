import { useState } from 'react';
import { FieldArrayProps } from '@/shared/types/exhibition/type';
import { Icon } from '@/shared/ui';
import ExpoInput from '../ExpoInput';

// 이보다 많으면 접은 채로 연다. 프로그램이 쌓여도 아래 입력까지 스크롤이 길어지지 않게 한다
const COLLAPSE_FROM = 5;

interface Props extends FieldArrayProps {
  title: string;
}

/** 검증에 걸린 섹션을 펼칠 때 쓴다. 접혀 있어도 ExpoInput 의 hidden input 은 그대로 남아 폼 검증이 걸린다 */
export const getProgramSectionId = (fieldName: FieldArrayProps['fieldName']) =>
  `program-section-${fieldName}`;

const TrainingModule = ({
  title,
  fields,
  append,
  remove,
  register,
  setValue,
  watch,
  fieldName,
  withPolicy,
}: Props) => {
  // 펼침 여부는 details 가 직접 들고 있는다. 프로그램을 추가해 개수가 바뀌어도 다시 접히지 않도록 처음 한 번만 정한다
  const [openByDefault] = useState(() => fields.length <= COLLAPSE_FROM);

  return (
    <details
      id={getProgramSectionId(fieldName)}
      open={openByDefault}
      className="group w-full rounded-14 border-1 border-solid border-neutral-tertiary"
    >
      <summary className="interaction flex min-h-56 cursor-pointer select-none list-none items-center gap-8 rounded-12 px-20 py-12 transition-colors duration-150 focus-visible:shadow-ring group-open:rounded-b-none [&::-webkit-details-marker]:hidden">
        <span className="text-body1 font-bold text-neutral-primary">
          {title}
        </span>
        <span className="text-body1 font-medium text-neutral-tertiary">
          {fields.length}개
        </span>
        <Icon
          name="chevronDown"
          size={20}
          className="ml-auto text-neutral-tertiary transition-transform duration-150 group-open:rotate-180"
        />
      </summary>
      <div className="w-full border-t-1 border-solid border-neutral-tertiary px-20 pb-20 pt-16 mobile:px-16">
        <ExpoInput
          fields={fields}
          append={append}
          remove={remove}
          register={register}
          setValue={setValue}
          watch={watch}
          fieldName={fieldName}
          withPolicy={withPolicy}
        />
      </div>
    </details>
  );
};

export default TrainingModule;
