import Link from 'next/link';
import { getRegistrationRoutes } from '@/shared/config';
import { buttonStyles, Card } from '@/shared/ui';

/**
 * 참가자 휴대전화 본인 인증과 기능 ON/OFF는 기능 설정 페이지에서만 바꾼다.
 * 수정 화면에 따로 토글을 두면 두 곳의 값이 엇갈려 보일 수 있어 그 페이지로 보낸다
 */
const FeatureSettingsNotice = ({ id }: { id: string }) => (
  <Card className="flex items-center justify-between gap-16 mobile:flex-col mobile:items-stretch">
    <div className="flex min-w-0 flex-col gap-4">
      <h2 className="text-headline1 font-bold text-neutral-primary">
        기능·휴대전화 인증 설정
      </h2>
      <p className="break-keep text-label1 font-regular text-neutral-tertiary">
        참가자 휴대전화 본인 인증과 이 박람회에서 쓸 기능은 기능 설정에서
        바꿉니다.
      </p>
    </div>
    <Link
      href={getRegistrationRoutes(id).features}
      className={buttonStyles({
        appearance: 'outlined',
        color: 'assistive',
        size: 'medium',
        fullWidth: false,
      })}
    >
      기능 설정으로 이동
    </Link>
  </Card>
);

export default FeatureSettingsNotice;
