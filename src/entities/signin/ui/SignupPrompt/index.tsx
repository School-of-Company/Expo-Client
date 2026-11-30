import Link from 'next/link';

const SignupPrompt = () => {
  return (
    <p className="flex items-center justify-center gap-8 text-label1 font-regular text-neutral-tertiary">
      아직 관리자 계정이 없나요?
      <Link
        href="/signup"
        className="font-bold text-brand underline-offset-4 hover:underline"
      >
        회원가입
      </Link>
    </p>
  );
};

export default SignupPrompt;
