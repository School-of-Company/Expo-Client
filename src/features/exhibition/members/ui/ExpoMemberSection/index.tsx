'use client';

import { FormEvent, useState } from 'react';
import {
  EXPO_MEMBER_ROLE_DESCRIPTION,
  EXPO_MEMBER_ROLE_LABEL,
  EXPO_MEMBER_ROLES,
} from '@/shared/config';
import { ExpoMemberRole } from '@/shared/types/exhibition/member/type';
import {
  Button,
  Card,
  EmptyState,
  Input,
  Menu,
  QueryError,
  SectionHeader,
  Select,
  Skeleton,
  confirmDialog,
} from '@/shared/ui';
import {
  useExpoMemberMutations,
  useExpoMembers,
} from '../../model/useExpoMembers';

const RoleSelect = ({
  value,
  onChange,
  disabled,
  label,
  size,
}: {
  value: ExpoMemberRole;
  onChange: (role: ExpoMemberRole) => void;
  disabled?: boolean;
  label: string;
  size?: 'large' | 'medium';
}) => (
  <Select
    aria-label={label}
    size={size}
    value={value}
    disabled={disabled}
    onChange={(event) => onChange(event.target.value as ExpoMemberRole)}
  >
    {EXPO_MEMBER_ROLES.map((role) => (
      <option key={role} value={role}>
        {EXPO_MEMBER_ROLE_LABEL[role]}
      </option>
    ))}
  </Select>
);

/** 운영진 목록·추가·역할 변경·내보내기. 서버는 관리자 ID 와 역할만 주고 받는다 */
const ExpoMemberSection = ({ expoId }: { expoId: string }) => {
  const members = useExpoMembers(expoId);
  const { add, changeRole, remove } = useExpoMemberMutations(expoId);
  const [adminId, setAdminId] = useState('');
  const [role, setRole] = useState<ExpoMemberRole>('MANAGER');

  const parsedAdminId = Number(adminId);
  const isValidAdminId =
    /^\d+$/.test(adminId) &&
    Number.isSafeInteger(parsedAdminId) &&
    parsedAdminId > 0;

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!isValidAdminId || add.isPending) return;
    add.mutate(
      { adminId: parsedAdminId, role },
      { onSuccess: () => setAdminId('') },
    );
  };

  const handleRoleChange = async (memberId: number, next: ExpoMemberRole) => {
    if (
      await confirmDialog({
        title: `관리자 ${memberId}의 역할을 ${EXPO_MEMBER_ROLE_LABEL[next]}(으)로 바꿀까요?`,
        confirmLabel: '바꾸기',
      })
    ) {
      changeRole.mutate({ adminId: memberId, role: next });
    }
  };

  const handleRemove = async (memberId: number) => {
    if (
      await confirmDialog({
        title: `관리자 ${memberId}을(를) 운영진에서 내보낼까요?`,
        description: '이 박람회가 그 관리자의 목록에서 사라집니다.',
        confirmLabel: '내보내기',
        tone: 'negative',
      })
    ) {
      remove.mutate(memberId);
    }
  };

  const isBusy = changeRole.isPending || remove.isPending;
  const showAdminIdError = adminId !== '' && !isValidAdminId;

  return (
    <section
      aria-labelledby="expo-member-title"
      className="flex flex-col gap-16"
    >
      <div className="flex flex-col gap-4">
        <SectionHeader title={<span id="expo-member-title">운영진</span>} />
        <ul className="flex flex-col gap-2 break-keep text-label1 font-regular text-neutral-tertiary">
          {EXPO_MEMBER_ROLES.map((value) => (
            <li key={value}>
              {EXPO_MEMBER_ROLE_LABEL[value]}:{' '}
              {EXPO_MEMBER_ROLE_DESCRIPTION[value]}
            </li>
          ))}
          <li>
            소유자는 최대 3명이며, 마지막 소유자는 내보내거나 바꿀 수 없습니다.
          </li>
        </ul>
      </div>

      {members.isError ? (
        <Card>
          <QueryError
            message={members.error.message}
            onRetry={() => members.refetch()}
          />
        </Card>
      ) : members.isLoading ? (
        <Card as="div" padding="none" role="status">
          <span className="sr-only">운영진을 불러오는 중...</span>
          <ul className="divide-y-1 divide-solid divide-neutral-tertiary">
            {[0, 1].map((index) => (
              <li
                key={index}
                className="flex items-center justify-between gap-12 px-20 py-16"
              >
                <Skeleton className="h-20 w-[120px]" />
                <Skeleton className="h-40 w-[140px]" />
              </li>
            ))}
          </ul>
        </Card>
      ) : members.data?.length === 0 ? (
        <Card as="div" padding="none">
          <EmptyState title="등록된 운영진이 없습니다." />
        </Card>
      ) : (
        <Card as="div" padding="none">
          <ul className="divide-y-1 divide-solid divide-neutral-tertiary">
            {(members.data ?? []).map((member) => (
              <li
                key={member.adminId}
                className="flex items-center gap-8 px-20 py-16"
              >
                <p className="min-w-0 flex-1 truncate text-body2 font-medium text-neutral-primary">
                  관리자 {member.adminId}
                </p>
                <div className="w-[140px] shrink-0 mobile:w-[112px]">
                  <RoleSelect
                    size="medium"
                    label={`관리자 ${member.adminId} 역할`}
                    value={member.role}
                    disabled={isBusy}
                    onChange={(next) => handleRoleChange(member.adminId, next)}
                  />
                </div>
                <Menu
                  label={`관리자 ${member.adminId} 더보기`}
                  items={[
                    {
                      label: '내보내기',
                      tone: 'negative',
                      disabled: isBusy,
                      onSelect: () => handleRemove(member.adminId),
                    },
                  ]}
                />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <form onSubmit={handleAdd} className="flex flex-col gap-16">
          <SectionHeader
            level={3}
            title="운영진 초대"
            description="가입 승인이 끝난 관리자의 ID(숫자)를 넣습니다. 이름으로 찾는 기능은 아직 없어 ID는 최고 관리자에게 확인해 주세요."
          />
          <div className="flex flex-col gap-8">
            <div className="flex items-center gap-8 mobile:flex-col mobile:items-stretch">
              <Input
                inputMode="numeric"
                aria-label="관리자 ID"
                placeholder="관리자 ID"
                value={adminId}
                error={showAdminIdError}
                aria-describedby={
                  showAdminIdError ? 'expo-member-admin-id-error' : undefined
                }
                onChange={(event) => setAdminId(event.target.value.trim())}
                className="min-w-0 flex-1"
              />
              <div className="w-[160px] shrink-0 mobile:w-full">
                <RoleSelect
                  label="초대할 역할"
                  value={role}
                  onChange={setRole}
                />
              </div>
              <Button
                type="submit"
                fullWidth={false}
                className="mobile:w-full"
                disabled={!isValidAdminId || add.isPending}
              >
                {add.isPending ? '추가 중...' : '추가'}
              </Button>
            </div>
            {showAdminIdError && (
              <p
                id="expo-member-admin-id-error"
                role="alert"
                className="text-label2 font-regular text-negative"
              >
                관리자 ID는 1 이상의 숫자입니다.
              </p>
            )}
          </div>
        </form>
      </Card>
    </section>
  );
};

export default ExpoMemberSection;
