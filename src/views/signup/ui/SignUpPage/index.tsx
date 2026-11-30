import { SignUpForm } from '@/features/auth/signup';

const SignUpPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background-secondary px-20 py-40">
      <div className="flex w-full max-w-[440px] flex-col gap-24">
        <SignUpForm />
      </div>
    </main>
  );
};

export default SignUpPage;
