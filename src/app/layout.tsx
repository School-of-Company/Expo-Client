import '../shared/styles/globals.css';
import 'react-toastify/dist/ReactToastify.css';
import TanstackProviders from '@/shared/libs/TanstackProviders';
import ThirdPartyScripts from '@/shared/libs/ThirdPartyScripts';
import ToastProvider from '@/shared/libs/ToastProvider';
import { pretendard } from '@/shared/styles/fonts';
import { ConfirmDialogHost } from '@/shared/ui/ConfirmDialog';
import StopModal from '@/shared/ui/StopModal';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Expo',
    template: '%s | Expo',
  },
  description: 'Expo는 박람회를 관리하는 서비스입니다.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body className="font-Pretendard">
        <TanstackProviders>
          <ToastProvider>
            <ThirdPartyScripts />
            {process.env.NEXT_PUBLIC_STOP === '1' ? <StopModal /> : null}
            {children}
            <ConfirmDialogHost />
          </ToastProvider>
        </TanstackProviders>
      </body>
    </html>
  );
}
