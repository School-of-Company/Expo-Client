import { SignupPrompt } from '@/entities/signin';
import { SignInForm } from '@/features/auth/signin';
import { Logo } from '@/shared/assets/brand';

const SignIn = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background-secondary px-20 py-40">
      <div className="flex w-full max-w-[440px] flex-col gap-24">
        <section className="flex flex-col gap-32 rounded-24 border-1 border-solid border-neutral-tertiary bg-neutral-primary p-40 shadow-small mobile:p-24">
          <div className="flex flex-col items-center gap-16 text-center">
            <Logo className="h-32 w-auto" />
            <div className="flex flex-col gap-6">
              <h1 className="text-title3 font-bold text-neutral-primary">
                관리자 로그인
              </h1>
              <p className="text-label1 font-regular text-neutral-tertiary">
                박람회를 만들고 운영하려면 로그인해 주세요.
              </p>
            </div>
          </div>
          <SignInForm />
        </section>
        <SignupPrompt />
      </div>
    </main>
  );
};

export default SignIn;
