import Link from 'next/link';
import { FieldErrors, UseFormRegister } from 'react-hook-form';
import { SignInData } from '@/shared/types/signin/type';
import { FormField, Icon, Input } from '@/shared/ui';

interface PasswordInputProps {
  register: UseFormRegister<SignInData>;
  errors: FieldErrors<SignInData>;
  passwordVisible: boolean;
  handlePasswordVisibilityToggle: () => void;
}

const PasswordInput = ({
  register,
  errors,
  passwordVisible,
  handlePasswordVisibilityToggle,
}: PasswordInputProps) => (
  <FormField
    label="비밀번호"
    error={errors.password?.message}
    trailing={
      <Link
        href="findPassword"
        className="rounded-4 text-label2 font-medium text-neutral-tertiary hover:text-neutral-primary focus-visible:shadow-ring"
      >
        비밀번호 찾기
      </Link>
    }
  >
    <Input
      {...register('password', {
        required: '비밀번호를 입력해주세요.',
      })}
      autoComplete="current-password"
      placeholder="비밀번호를 입력해주세요."
      type={passwordVisible ? 'text' : 'password'}
      error={!!errors.password}
      icon={<Icon name={passwordVisible ? 'eye' : 'eyeSlash'} size={20} />}
      iconLabel={passwordVisible ? '비밀번호 숨기기' : '비밀번호 보기'}
      onIconClick={handlePasswordVisibilityToggle}
    />
  </FormField>
);

export default PasswordInput;
