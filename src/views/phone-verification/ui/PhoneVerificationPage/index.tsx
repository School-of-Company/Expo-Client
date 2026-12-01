import { Suspense } from 'react';
import { PhoneVerificationForm } from '@/features/phone-verification';

const PhoneVerificationPage = () => {
  return (
    <main className="flex min-h-screen flex-col items-center bg-background-primary px-20 pb-56 pt-[120px] mobile:pt-40">
      <div className="w-full max-w-[480px]">
        <Suspense>
          <PhoneVerificationForm />
        </Suspense>
      </div>
    </main>
  );
};

export default PhoneVerificationPage;
