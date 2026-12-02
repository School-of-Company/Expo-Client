import { useDeleteUserAccount } from '@/features/admin';
import { useLogout } from '@/features/auth/logout';
import { AdminData } from '@/shared/types/admin/type';
import { Card, Icon, Menu } from '@/shared/ui';

const ProfileInfo = ({ label, value }: { label: string; value: string }) => (
  <div className="flex min-w-0 flex-col gap-4 mobile:flex-row mobile:items-center mobile:gap-12">
    <dt className="text-label2 font-medium text-neutral-tertiary mobile:w-48 mobile:shrink-0">
      {label}
    </dt>
    <dd className="min-w-0 truncate text-body1 font-medium text-neutral-primary">
      {value}
    </dd>
  </div>
);

const AdminProfile = ({ data }: { data: AdminData }) => {
  const {
    mutate: logout,
    isPending: isLogoutPending,
    isSuccess: isLogoutSuccess,
  } = useLogout();
  const {
    mutate: deleteAccount,
    isPending: isDeletePending,
    isSuccess: isDeleteSuccess,
  } = useDeleteUserAccount();

  return (
    <Card
      aria-label="내 계정"
      className="relative flex items-center gap-20 mobile:items-start mobile:gap-16"
    >
      <span className="flex h-56 w-56 shrink-0 items-center justify-center rounded-full bg-neutral-secondary text-neutral-tertiary mobile:h-48 mobile:w-48">
        <Icon name="person" size={28} />
      </span>
      <dl className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.6fr)] gap-24 mobile:grid-cols-1 mobile:gap-8">
        <ProfileInfo label="이름" value={data.name} />
        <ProfileInfo label="아이디" value={data.nickname} />
        <ProfileInfo label="이메일" value={data.email} />
      </dl>
      <div className="shrink-0 mobile:self-start">
        <Menu
          icon="logout"
          label="로그아웃 · 회원탈퇴 메뉴"
          className="-mr-8"
          items={[
            {
              label: '로그아웃',
              icon: 'logout',
              onSelect: () => logout(),
              disabled: isLogoutPending || isLogoutSuccess,
            },
            {
              label: '회원탈퇴',
              icon: 'person',
              tone: 'negative',
              onSelect: () => deleteAccount(),
              disabled: isDeletePending || isDeleteSuccess,
            },
          ]}
        />
      </div>
    </Card>
  );
};

export default AdminProfile;
