import { AttendanceMonitor } from '@/features/registration/attendance';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';
import { RegistrationTabs } from '@/widgets/registration';

const RegistrationAttendancePage = () => {
  return (
    <PageLayout header={<Header />}>
      <RegistrationTabs />
      <AttendanceMonitor />
    </PageLayout>
  );
};

export default RegistrationAttendancePage;
