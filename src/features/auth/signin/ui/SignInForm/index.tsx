'use client';

import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { IdInput, PasswordInput } from '@/entities/signin';
import { SignInData } from '@/shared/types/signin/type';
import Button from '@/shared/ui/Button';
import { useSignin } from '../../model/useSignin';

const SignInForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInData>();
  const { mutate: signin, isPending, isSuccess, isLocked } = useSignin();
  const [passwordVisible, setPasswordVisible] = useState(false);

  const handlePasswordVisibilityToggle = useCallback(
    () => setPasswordVisible((prev) => !prev),
    [],
  );

  const onSubmit = useCallback(
    (data: SignInData) => {
      signin(data);
    },
    [signin],
  );

  return (
    <form
      method="POST"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-32"
    >
      <div className="flex flex-col gap-20">
        <IdInput register={register} errors={errors} />
        <PasswordInput
          register={register}
          errors={errors}
          passwordVisible={passwordVisible}
          handlePasswordVisibilityToggle={handlePasswordVisibilityToggle}
        />
      </div>
      <Button
        type="submit"
        loading={isPending}
        disabled={isSuccess || isLocked}
      >
        로그인
      </Button>
    </form>
  );
};

export default SignInForm;
