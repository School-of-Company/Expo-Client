import { Logo, Navigation } from '@/entities/layout/Header';

/** 관리자 화면 공통 머리. 높이 64, 콘텐츠 폭은 Grid(1100)와 맞춘다 */
const Header = () => {
  return (
    <header className="sticky top-0 z-[6] w-full border-b-1 border-solid border-neutral-tertiary bg-neutral-primary">
      <div className="mx-auto flex h-64 w-full max-w-grid items-center justify-between px-20 mobile:h-56">
        <Logo />
        <Navigation />
      </div>
    </header>
  );
};

export default Header;
