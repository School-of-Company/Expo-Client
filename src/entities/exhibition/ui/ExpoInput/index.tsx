import React, { useState } from 'react';
import {
  DATE_TIME_PATTERN,
  isDateTimeRangeInvalid,
  isProgramTitleTooLong,
  PROGRAM_TITLE_MAX_LENGTH,
} from '@/shared/config/validation';
import { FieldArrayProps } from '@/shared/types/exhibition/type';
import {
  AddItemButton,
  Badge,
  Button,
  confirmDialog,
  IconButton,
} from '@/shared/ui';
import Modal from '../Modal';

const ExpoInput = ({
  fields,
  append,
  remove,
  register,
  setValue,
  watch,
  fieldName,
  withPolicy,
}: FieldArrayProps) => {
  // 'new' 면 추가, 숫자면 그 항목 수정
  const [editing, setEditing] = useState<number | 'new' | null>(null);

  const items = watch(fieldName);

  const handleRemove = async (index: number) => {
    // 박람회 수정은 목록 전체 교체라 저장된 프로그램을 빼면 서버에서 삭제된다
    if (
      items[index]?.id != null &&
      !(await confirmDialog({
        title: `'${items[index].title}' 프로그램을 목록에서 뺄까요?`,
        description:
          '저장하면 이 프로그램이 삭제됩니다. 신청 이력이 있는 프로그램은 삭제할 수 없습니다.',
        confirmLabel: '목록에서 빼기',
        tone: 'negative',
      }))
    )
      return;
    remove(index);
  };

  return (
    <div className="relative flex flex-col gap-12">
      {editing !== null && (
        <Modal
          fieldName={fieldName}
          initial={editing === 'new' ? undefined : items[editing]}
          withPolicy={withPolicy}
          onClose={() => setEditing(null)}
          onSubmit={(item) => {
            if (editing === 'new') append(item);
            else
              setValue(`${fieldName}.${editing}`, {
                ...items[editing],
                ...item,
              });
            setEditing(null);
          }}
        />
      )}
      {fields.length > 0 && (
        <ul className="flex flex-col gap-8">
          {fields.map((field, index) => (
            <li
              key={field.id}
              className="flex items-center justify-between gap-12 rounded-12 border-1 border-solid border-neutral-tertiary py-8 pl-12 pr-8"
            >
              <div className="flex min-w-0 flex-1 items-center gap-10">
                <span className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-8 bg-neutral-secondary text-caption1 font-bold text-neutral-tertiary">
                  {index + 1}
                </span>
                {/* 제목은 입력칸이 아니라 글자로 보여 준다. append 직후 첫 렌더에서도 field 값으로 채워진다 */}
                <input
                  type="hidden"
                  {...register(`${fieldName}.${index}.title`, {
                    required: '연수를 입력해주세요',
                    validate: (title) =>
                      !isProgramTitleTooLong(title) ||
                      `프로그램명은 ${PROGRAM_TITLE_MAX_LENGTH}자 이하로 입력해주세요.`,
                  })}
                />
                <p className="min-w-0 flex-1 truncate text-label1 font-medium text-neutral-primary">
                  {items[index]?.title || field.title}
                </p>
                {withPolicy && (
                  <Badge
                    size="xsmall"
                    tone={items[index]?.policy ? 'brand' : 'neutral'}
                  >
                    {items[index]?.policy ? '온라인 신청' : '신청 안 받음'}
                  </Badge>
                )}
                <input
                  type="hidden"
                  {...register(`${fieldName}.${index}.startedAt`, {
                    required: '연수 시작 일과 시간을 입력해주세요.',
                    pattern: DATE_TIME_PATTERN,
                  })}
                />
                <input
                  type="hidden"
                  {...register(`${fieldName}.${index}.endedAt`, {
                    required: '연수 종료 일과 시간을 입력해주세요.',
                    pattern: DATE_TIME_PATTERN,
                    validate: (endedAt, formValues) =>
                      !isDateTimeRangeInvalid(
                        formValues[fieldName][index]?.startedAt ?? '',
                        endedAt,
                      ) || '프로그램 종료 일시는 시작 일시보다 늦어야 합니다.',
                  })}
                />
              </div>
              <div className="flex flex-shrink-0 items-center gap-4">
                <Button
                  appearance="outlined"
                  color="assistive"
                  size="small"
                  fullWidth={false}
                  aria-label={`${items[index]?.title || field.title} 수정`}
                  onClick={() => setEditing(index)}
                >
                  수정
                </Button>
                <IconButton
                  icon="close"
                  size="medium"
                  label={`${items[index]?.title || field.title} 목록에서 빼기`}
                  onClick={() => handleRemove(index)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <AddItemButton onClick={() => setEditing('new')} />
    </div>
  );
};

export default ExpoInput;
