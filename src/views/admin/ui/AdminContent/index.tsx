'use client';

import { toast } from 'react-toastify';
import { AdminProfile } from '@/entities/admin';
import {
  expoListCategories,
  requestSignUpCategories,
  useAdminData,
  useCheckActions,
  useDeleteActions,
} from '@/features/admin';
import { canDeleteExpo } from '@/shared/config';
import { withLoading } from '@/shared/hocs';
import { EXPO_FORBIDDEN_MESSAGE } from '@/shared/libs/http/apiError';
import { Badge, SectionHeader, confirmDialog } from '@/shared/ui';
import { TableForm } from '@/shared/ui/Table';

/**
 * 관리자 화면 본문: 내 계정 · 회원가입 요청 · 등록된 박람회.
 * 관리자 승인 · 계정 목록 화면. 화면 틀(카드 · 섹션 머리)은 리디자인 가이드를 따른다
 */
const AdminContent = () => {
  const {
    expoListData,
    page,
    requestSignUpData,
    requestAdminData,
    canApproveSignUp,
    superAdmin,
    isLoading,
  } = useAdminData();
  const { approveSignup, rejectSignup } = useCheckActions();
  const { deleteExpo } = useDeleteActions();

  const checkSignupActions = {
    CheckBadge: approveSignup,
    DeleteBadge: rejectSignup,
  };

  const expos = expoListData?.content ?? [];
  // 표는 객체의 값을 모두 칸으로 그려서 표에 없는 값은 뺀다
  const expoList = expos.map(
    ({ coverImage: _coverImage, myRole: _myRole, ...rest }) => rest,
  );

  // 박람회 삭제는 OWNER 만 한다. 지울 수 있는 박람회가 하나도 없으면 삭제 버튼을 두지 않는다
  const isDeletable = (id: string) =>
    superAdmin || canDeleteExpo(expos.find((expo) => expo.id === id)?.myRole);
  const hasDeletableExpo =
    superAdmin || expos.some(({ id }) => isDeletable(id));

  // 박람회 삭제는 되돌릴 수 없어 한 번 더 확인한다
  const deleteExpoActions = {
    DeleteBadge: async (id: string) => {
      if (!isDeletable(id)) {
        toast.error(
          `${EXPO_FORBIDDEN_MESSAGE} 삭제는 소유자만 할 수 있습니다.`,
        );
        return;
      }
      const title = expoList.find((expo) => expo.id === id)?.title;
      const target = title ? `'${title}' 박람회` : '선택한 박람회';
      if (
        await confirmDialog({
          title: `${target}를 삭제할까요?`,
          description: '삭제하면 되돌릴 수 없습니다.',
          confirmLabel: '삭제',
          tone: 'negative',
        })
      ) {
        deleteExpo(id);
      }
    },
  };
  const requestSignUp = requestSignUpData?.data || [];
  const requestAdmin = requestAdminData?.data;
  const expoCount = expoListData?.totalElements ?? expoList.length;

  return withLoading({
    isLoading,
    children: (
      <div className="flex flex-col gap-40 mobile:gap-32">
        {requestAdmin && <AdminProfile data={requestAdmin} />}

        {canApproveSignUp && (
          <section
            aria-labelledby="admin-signup-title"
            className="flex flex-col gap-16"
          >
            <SectionHeader
              title={
                <span
                  id="admin-signup-title"
                  className="flex items-center gap-8"
                >
                  회원가입 요청
                  <Badge
                    tone={requestSignUp.length > 0 ? 'brand' : 'neutral'}
                    size="xsmall"
                  >
                    {requestSignUp.length}
                  </Badge>
                </span>
              }
              description="요청을 고른 뒤 아래에서 승인하거나 삭제하세요."
            />
            {/* 표 테두리는 TableForm 이 그린다. 회색 바탕 위에서 흰 면으로 보이게 감싼다 */}
            <div className="rounded-16">
              <TableForm
                categories={requestSignUpCategories}
                data={requestSignUp}
                maxHeight="414px"
                footerType="check"
                text="요청"
                actions={checkSignupActions}
              />
            </div>
          </section>
        )}

        <section
          aria-labelledby="admin-expo-title"
          className="flex flex-col gap-16"
        >
          <SectionHeader
            title={
              <span id="admin-expo-title" className="flex items-center gap-8">
                등록된 박람회
                <Badge size="xsmall">{expoCount}</Badge>
              </span>
            }
            description={
              hasDeletableExpo
                ? '박람회를 고른 뒤 아래에서 삭제할 수 있어요. 삭제하면 되돌릴 수 없습니다.'
                : undefined
            }
          />
          <div className="rounded-16">
            <TableForm
              key={page}
              id="expo-list"
              totalPage={expoListData?.totalPages}
              totalCount={expoListData?.totalElements}
              categories={expoListCategories}
              data={expoList}
              maxHeight="414px"
              footerType={hasDeletableExpo ? 'delete' : 'default'}
              text="등록된 박람회"
              actions={deleteExpoActions}
            />
          </div>
        </section>
      </div>
    ),
  });
};

export default AdminContent;
