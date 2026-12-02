import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { SignUpData } from '@/shared/types/signup/type';
import { FormField, Input } from '@/shared/ui';

interface NameInputProps {
  register: UseFormRegister<SignUpData>;
  errors: FieldErrors<SignUpData>;
}

const NameInput = ({ register, errors }: NameInputProps) => (
  <FormField label="이름" error={errors.name?.message}>
    <Input
      {...register('name', {
        required: '이름을 입력해주세요.',
        maxLength: { value: 10, message: '이름은 10자 이하로 입력해주세요.' },
      })}
      type="text"
      autoComplete="name"
      placeholder="이름을 입력해주세요."
      error={!!errors.name}
    />
  </FormField>
);

export default NameInput;
