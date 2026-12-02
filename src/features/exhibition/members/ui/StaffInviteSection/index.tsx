'use client';

import { QRCodeSVG } from 'qrcode.react';
import { FormEvent, useState } from 'react';
import { toast } from 'react-toastify';
import { getStaffLink } from '@/shared/config';
import { formatKstDateTime } from '@/shared/libs/kstDateTime';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FormField,
  Input,
  KstDateTimeInput,
  Menu,
  QueryError,
  SectionHeader,
  Skeleton,
  confirmDialog,
} from '@/shared/ui';
import {
  STAFF_INVITE_STATUS_LABEL,
  toStaffInviteStatus,
} from '../../model/staffInviteStatus';
import {
  useStaffInviteMutations,
  useStaffInvites,
} from '../../model/useExpoMembers';

const LABEL_MAX_LENGTH = 100;

// 기본 만료는 오늘 23:59(한국 시각). 이미 지났으면 지금부터 12시간
const defaultExpiresAt = () => {
  const now = Date.now();
  const kstToday = new Date(now + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const endOfDay = new Date(`${kstToday}T23:59:00+09:00`);
  return endOfDay.getTime() - now > 60 * 60 * 1000
    ? endOfDay
    : new Date(now + 12 * 60 * 60 * 1000);
};

/** 방금 만든 링크. 비밀값은 서버가 이때 한 번만 주므로 화면을 떠나면 다시 볼 수 없다 */
const CreatedLink = ({
  link,
  label,
  onClose,
}: {
  link: string;
  label: string;
  onClose: () => void;
}) => {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('링크를 복사했습니다.');
    } catch {
      toast.error('복사하지 못했습니다. 링크를 길게 눌러 직접 복사해 주세요.');
    }
  };

  return (
    <Card
      as="div"
      role="status"
      className="flex flex-col items-center gap-16 text-center"
    >
      <div className="flex flex-col gap-4">
        <p className="text-headline1 font-bold text-neutral-primary">
          {label} 링크를 만들었습니다
        </p>
        <p className="break-keep text-label1 font-regular text-negative">
          이 링크와 QR은 지금만 볼 수 있습니다. 스태프 폰으로 찍거나 복사해
          전달한 뒤 닫아 주세요. 링크를 가진 사람은 누구나 입장 처리를 할 수
          있습니다.
        </p>
      </div>
      <QRCodeSVG value={link} className="h-[220px] w-[220px]" />
      <p className="w-full break-all rounded-12 bg-neutral-secondary px-12 py-8 text-label1 font-regular text-neutral-secondary">
        {link}
      </p>
      <div className="flex w-full gap-8">
        <Button
          appearance="outlined"
          color="primary"
          size="medium"
          fullWidth={false}
          className="flex-1"
          onClick={copy}
        >
          링크 복사
        </Button>
        <Button
          color="assistive"
          size="medium"
          fullWidth={false}
          className="flex-1"
          onClick={onClose}
        >
          닫기
        </Button>
      </div>
    </Card>
  );
};

/** 스태프 링크 발급·회수. 링크로 연 화면은 입장·퇴장·간편입장·프로그램 출석만 한다 */
const StaffInviteSection = ({ expoId }: { expoId: string }) => {
  const invites = useStaffInvites(expoId);
  const { create, revoke } = useStaffInviteMutations(expoId);
  const [label, setLabel] = useState('');
  const [expiresAt, setExpiresAt] = useState<Date | null>(defaultExpiresAt);
  const [created, setCreated] = useState<{
    link: string;
    label: string;
  } | null>(null);

  const trimmed = label.trim();
  const isFuture = expiresAt !== null && expiresAt.getTime() > Date.now();
  const canSubmit =
    trimmed.length > 0 &&
    trimmed.length <= LABEL_MAX_LENGTH &&
    isFuture &&
    !create.isPending;

  const handleCreate = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || !expiresAt) return;
    create.mutate(
      { label: trimmed, expiresAt: expiresAt.toISOString() },
      {
        onSuccess: (invite) => {
          if (!invite.secret) {
            toast.error('링크 비밀값을 받지 못했습니다. 다시 만들어 주세요.');
            return;
          }
          setCreated({
            link: getStaffLink(window.location.origin, invite.secret),
            label: invite.label,
          });
          setLabel('');
        },
      },
    );
  };

  const handleRevoke = async (inviteId: string, inviteLabel: string) => {
    if (
      await confirmDialog({
        title: `'${inviteLabel}' 스태프 링크를 회수할까요?`,
        description: '이 링크로 연 화면은 곧 입장 처리를 못 하게 됩니다.',
        confirmLabel: '회수',
        tone: 'negative',
      })
    ) {
      revoke.mutate(inviteId);
    }
  };

  const now = Date.now();
  const sorted = [...(invites.data ?? [])].sort((a, b) =>
    b.expiresAt.localeCompare(a.expiresAt),
  );

  return (
    <section
      aria-labelledby="staff-invite-title"
      className="flex flex-col gap-16"
    >
      <SectionHeader
        title={<span id="staff-invite-title">스태프 링크</span>}
        description="로그인 없이 현장 스태프가 폰으로 입장·퇴장·간편입장·프로그램 출석만 할 수 있는 링크입니다. 명단 조회나 설정은 할 수 없습니다. 입구·강의실마다 따로 만들어 두면 필요할 때 하나만 회수할 수 있습니다."
      />

      {created && (
        <CreatedLink
          link={created.link}
          label={created.label}
          onClose={() => setCreated(null)}
        />
      )}

      <Card>
        <form onSubmit={handleCreate} className="flex flex-col gap-20">
          <SectionHeader level={3} title="새 링크 만들기" />
          <FormField label="이름" description="예: 정문 입구, 2층 강의실">
            <Input
              value={label}
              maxLength={LABEL_MAX_LENGTH}
              onChange={(event) => setLabel(event.target.value)}
            />
          </FormField>
          <FormField
            label="만료 시각 (한국 시각)"
            error={
              expiresAt && !isFuture
                ? '만료 시각은 지금보다 뒤여야 합니다.'
                : undefined
            }
          >
            <KstDateTimeInput
              label="스태프 링크 만료 시각"
              error={!!expiresAt && !isFuture}
              value={expiresAt}
              onChange={setExpiresAt}
            />
          </FormField>
          <Button type="submit" disabled={!canSubmit}>
            {create.isPending ? '만드는 중...' : '링크 만들기'}
          </Button>
        </form>
      </Card>

      {invites.isError ? (
        <Card>
          <QueryError
            message={invites.error.message}
            onRetry={() => invites.refetch()}
          />
        </Card>
      ) : invites.isLoading ? (
        <Card as="div" padding="none" role="status">
          <span className="sr-only">스태프 링크를 불러오는 중...</span>
          <ul className="divide-y-1 divide-solid divide-neutral-tertiary">
            {[0, 1].map((index) => (
              <li key={index} className="flex flex-col gap-6 px-20 py-16">
                <Skeleton className="h-20 w-[160px]" />
                <Skeleton className="h-16 w-[200px]" />
              </li>
            ))}
          </ul>
        </Card>
      ) : sorted.length === 0 ? (
        <Card as="div" padding="none">
          <EmptyState title="만든 스태프 링크가 없습니다." />
        </Card>
      ) : (
        <Card as="div" padding="none">
          <ul className="divide-y-1 divide-solid divide-neutral-tertiary">
            {sorted.map((invite) => {
              const status = toStaffInviteStatus(invite, now);
              return (
                <li
                  key={invite.inviteId}
                  className="flex items-center gap-8 px-20 py-16"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex min-w-0 items-center gap-8">
                      <p className="truncate text-body2 font-medium text-neutral-primary">
                        {invite.label}
                      </p>
                      <Badge
                        size="xsmall"
                        tone={status === 'ACTIVE' ? 'positive' : 'neutral'}
                      >
                        {STAFF_INVITE_STATUS_LABEL[status]}
                      </Badge>
                    </div>
                    <p className="text-label1 font-regular text-neutral-tertiary">
                      {status === 'REVOKED'
                        ? `${formatKstDateTime(invite.revokedAt)} 회수`
                        : `${formatKstDateTime(invite.expiresAt)} 만료`}
                    </p>
                  </div>
                  {status === 'ACTIVE' && (
                    <Menu
                      label={`${invite.label} 더보기`}
                      items={[
                        {
                          label: '회수',
                          tone: 'negative',
                          disabled: revoke.isPending,
                          onSelect: () =>
                            handleRevoke(invite.inviteId, invite.label),
                        },
                      ]}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </section>
  );
};

export default StaffInviteSection;
