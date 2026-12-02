'use client';

import { AnswerList } from '@/entities/form';
import { useModalDialog } from '@/shared/model';
import { Button, confirmDialog, Loading } from '@/shared/ui';
import {
  DialogField,
  DialogNote,
  DialogSection,
  formatDateTime,
  RegistrationDialog,
  SectionError,
} from '../../../common';
import {
  formatDefinitionSchedule,
  getLedgerErrorMessage,
  getPromotionWindowLabel,
  isCancellableStatus,
  LEDGER_STATUS_LABEL,
  LEDGER_STATUS_STYLE,
  OCCUPATION_LABEL,
  PROGRAM_TYPE_LABEL,
  toLedgerRow,
  useApplicationDetail,
  useCancelApplication,
  usePromoteApplication,
  useWaitlistContext,
} from '../../../common/model/ledger';

interface ApplicationDetailModalProps {
  expoId: string;
  applicationId: string;
  onClose: () => void;
}

const AnswerSection = ({
  title,
  questions,
  answers,
  currentInfo,
}: {
  title: string;
  questions: unknown;
  answers: Record<string, unknown> | null;
  currentInfo?: boolean;
}) => (
  <DialogSection title={title}>
    <AnswerList
      questions={questions}
      answers={answers}
      currentInfo={currentInfo}
    />
  </DialogSection>
);

/** 신청 한 건을 원장에서 다시 조회해 최신 상태와 상태 변경 이력을 보여 준다 */
const ApplicationDetailModal = ({
  expoId,
  applicationId,
  onClose,
}: ApplicationDetailModalProps) => {
  const { data, error, isLoading, isError, refetch } = useApplicationDetail(
    expoId,
    applicationId,
  );
  const cancellation = useCancelApplication(expoId);
  const promotion = usePromoteApplication(expoId);

  const dialogRef = useModalDialog({ onClose });

  const row = data ? toLedgerRow(data) : null;
  // 이력은 오래된 순으로 보여 준다
  const history = data
    ? [...data.history].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    : [];

  const waitlist = useWaitlistContext(
    expoId,
    row?.status === 'WAITING' ? row : null,
  );

  const handlePromote = async () => {
    if (!row || promotion.isPending) return;
    // 학생·보호자 묶음이면 서버가 구성원 하나만 지정해도 묶음 전체를 확정하거나 전부 대기로 둔다
    const ok = await confirmDialog({
      title: `${row.name}님의 '${row.title}' 대기를 확정할까요?`,
      description:
        '전화로 참여 의사를 확인한 뒤에 진행하세요. 학생·보호자 묶음이면 묶음 전체가 함께 확정되며, 확정한 신청은 되돌릴 수 없습니다.',
      confirmLabel: '확정',
    });
    if (!ok) return;
    promotion.mutate(row.id);
  };

  const handleCancel = async () => {
    if (!row || cancellation.isPending) return;
    // 확정 취소는 빈 자리로 대기자가 자동 승급된다
    const autoPromotion =
      row.status === 'CONFIRMED' ? '대기자가 있으면 자동으로 확정됩니다. ' : '';
    const ok = await confirmDialog({
      title: `${row.name}님의 '${row.title}' 신청을 취소할까요?`,
      description: `${autoPromotion}취소한 신청은 되돌릴 수 없습니다.`,
      confirmLabel: '신청 취소',
      cancelLabel: '닫기',
      tone: 'negative',
    });
    if (!ok) return;
    cancellation.mutate(row.id);
  };

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center py-40">
          <Loading />
        </div>
      );
    }
    if (isError) {
      return (
        <SectionError
          message={getLedgerErrorMessage(
            error,
            '신청 상세를 불러오지 못했습니다.',
          )}
          onRetry={() => refetch()}
        />
      );
    }
    if (!row) {
      return (
        <p className="py-40 text-center text-label1 text-neutral-tertiary">
          신청을 찾을 수 없습니다. 원장에서 삭제되었거나 다른 행사의 신청입니다.
        </p>
      );
    }
    return (
      <>
        <DialogSection title="참가자">
          <dl className="flex flex-col gap-10">
            <DialogField label="이름">{row.name}</DialogField>
            <DialogField label="구분">
              {row.isRepresentative ? '대표자' : '동행자'}
            </DialogField>
            <DialogField label="직업">
              {row.occupation ? OCCUPATION_LABEL[row.occupation] : '-'}
            </DialogField>
            {/* 연수 연결은 직업과 섞지 않고 따로 표시한다 */}
            <DialogField label="연수 연결">
              {row.linkedTraineeId !== null
                ? `연결됨 (연수자 ${row.linkedTraineeId})`
                : '없음'}
            </DialogField>
            <DialogField label="개인 번호">
              {row.phoneNumber ?? '없음'}
            </DialogField>
            <DialogField label="대표 수신 번호">
              {row.notificationPhoneNumber ?? '없음'}
            </DialogField>
          </dl>
        </DialogSection>

        <AnswerSection
          title="참가자 등록 답변 (현재)"
          questions={null}
          answers={data?.participant.information ?? null}
          currentInfo
        />

        <DialogSection title="신청">
          <dl className="flex flex-col gap-10">
            <DialogField label="회차">
              {`[${PROGRAM_TYPE_LABEL[row.programType]}] ${row.title}`}
            </DialogField>
            <DialogField label="일시">
              {formatDefinitionSchedule(row.startedAt, row.endedAt)}
            </DialogField>
            <DialogField label="상태">
              {
                <span className={LEDGER_STATUS_STYLE[row.status]}>
                  {LEDGER_STATUS_LABEL[row.status]}
                </span>
              }
            </DialogField>
            <DialogField label="신청일시">
              {formatDateTime(row.createdAt)}
            </DialogField>
            <DialogField label="신청 ID">
              {<span className="break-all">{row.id}</span>}
            </DialogField>
          </dl>
        </DialogSection>

        <AnswerSection
          title="신청 당시 답변"
          questions={data?.questions ?? null}
          answers={data?.answers ?? null}
        />

        <DialogSection title="상태 변경 이력">
          {history.length === 0 ? (
            <DialogNote>이력이 없습니다.</DialogNote>
          ) : (
            <ol className="flex flex-col gap-8">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-16 text-label1 font-medium"
                >
                  <span className="w-[120px] flex-none text-neutral-tertiary">
                    {formatDateTime(item.createdAt)}
                  </span>
                  <span className={LEDGER_STATUS_STYLE[item.status]}>
                    {LEDGER_STATUS_LABEL[item.status]}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </DialogSection>

        {row.status === 'WAITING' && (
          <DialogSection title="대기 수동 확정">
            <dl className="flex flex-col gap-10">
              <DialogField label="대기 순서">
                {waitlist.data
                  ? waitlist.data.position
                    ? `${waitlist.data.position}번째 / 대기 ${waitlist.data.total}건`
                    : `순서를 찾지 못했습니다 / 대기 ${waitlist.data.total}건`
                  : waitlist.isError
                    ? '확인하지 못했습니다'
                    : '확인 중'}
              </DialogField>
              <DialogField label="승급 방식">
                {getPromotionWindowLabel(waitlist.data?.policy ?? null) ??
                  '확인 중'}
              </DialogField>
            </dl>
            <DialogNote>
              자동 승급이 멈춘 뒤 대기 승급 마감 전까지만 확정할 수 있습니다.
              정원·자격·시간 충돌·진행 중 참여 제안은 서버가 다시 확인하며,
              실패해도 대기는 그대로 남습니다.
            </DialogNote>
            <Button disabled={promotion.isPending} onClick={handlePromote}>
              {promotion.isPending ? '확정하는 중...' : '대기 수동 확정'}
            </Button>
          </DialogSection>
        )}

        {isCancellableStatus(row.status) && (
          <div className="flex flex-col gap-12">
            <DialogNote>
              이 프로그램에 이미 출석한 신청은 서버가 취소를 거절합니다.
              입장했거나 취소 기간이 끝났어도 출석 전이면 관리자는 취소할 수
              있습니다.
            </DialogNote>
            <Button
              appearance="outlined"
              color="negative"
              disabled={cancellation.isPending}
              onClick={handleCancel}
            >
              {cancellation.isPending ? '취소하는 중...' : '신청 취소'}
            </Button>
          </div>
        )}
      </>
    );
  };

  return (
    <RegistrationDialog
      titleId="application-detail-title"
      title="신청 상세"
      closeOnOverlayClick
      dialogRef={dialogRef}
      onClose={onClose}
    >
      {renderBody()}
    </RegistrationDialog>
  );
};

export default ApplicationDetailModal;
