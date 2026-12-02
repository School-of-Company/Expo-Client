import { Suspense } from 'react';
import { PageHeader, PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';
import AdminContent from '../AdminContent';

const AdminPage = () => {
  return (
    <PageLayout header={<Header />}>
      <PageHeader
        title="관리자"
        description="내 계정과 회원가입 요청, 등록된 박람회를 한곳에서 관리하세요."
      />
      <Suspense>
        <AdminContent />
      </Suspense>
    </PageLayout>
  );
};

export default AdminPage;
