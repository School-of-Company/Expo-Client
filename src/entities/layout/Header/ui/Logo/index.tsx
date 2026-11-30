import Link from 'next/link';
import { Logo } from '@/shared/assets/brand';

const HeaderLogo = () => {
  return (
    <Link href="/admin" aria-label="홈으로 이동">
      <Logo className="h-28 w-auto" />
    </Link>
  );
};

export default HeaderLogo;
