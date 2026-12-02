'use client';

import { useState } from 'react';
import { AnswerList } from '@/entities/form';
import { Button, Loading } from '@/shared/ui';
import {
  DialogField,
  DialogNote,
  DialogSection,
  formatDateTime,
  RegistrationDialog,
  SectionError,
} from '../../../common';
import { OCCUPATION_LABEL } from '../../../common/model/ledger';
import {
  getPreregisterErrorMessage,
  isPreregisterCancellable,
  parseInformationJson,
  PREREGISTER_STATUS_LABEL,
  PreregisterRow,
  toPreregisterRow,
  useCancelPreregistration,
  usePreregisterDetail,
  usePreregisterParty,
} from '../../../common/model/preregisterLedger';

interface PreregisterDetailModalProps {
  expoId: string;
  rowKey: string;
  sessionLabel: (sessionId: number) => string;
  onClose: () => void;
}

const RELATION_LABEL = {
  REPRESENTATIVE: '대표자',
  COMPANION: '동행자',
  PARTY: '대기 일행',
} as const;

/**
 * 확정 행은 취소, 대기 행은 대기 철회. 누르면 바로 보내지 않고 대상 이름·인원을 확인받는다.
 * 대표자는 동행자가 남아 있으면 혼자 취소할 수 없어(서버 409) 같은 일행 전체를 함께 취소한다
 */
const CancelSection = ({
  expoId,
  row,
}: {
  expoId: string;
  row: PreregisterRow;
}) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const cancellation = useCancelPreregistration(expoId);
  const party = usePreregisterParty(expoId, row, isConfirming);
  const isWithdrawal = row.status === 'WAITING';
  const isParty = row.relation === 'REPRESENTATIVE' && !isWithdrawal;
  // 일행 조회 사이에 상태가 바뀌어 대표자가 빠졌으면 대표자만 대상으로 둔다. 서버가 다시 판정한다
  const targets = isParty
    ? party.data?.length
      ? party.data
      : party.isSuccess
        ? [row]
        : null
    : [row];
  const people = targets?.reduce((sum, target) => sum + target.applicants, 0);
  const action = isWithdrawal ? '대기 철회' : '취소';

  const handleConfirm = () => {
    if (!targets || cancellation.isPending) return;
    cancellation.mutate(
      { keys: targets.map((target) => target.id), isWithdrawal },
      { onSuccess: () => setIsConfirming(false) },
    );
  };

  if (!isConfirming) {
    return (
      <div className="flex flex-col gap-12">
        <DialogNote>
          이미 입장한 참가자이거나 취소 기간이 끝났으면 서버가 {action}를
          거절합니다.
        </DialogNote>
        <Button
          appearance="outlined"
          color="negative"
          onClick={() => setIsConfirming(true)}
        >
          {action}
        </Button>
      </div>
    );
  }

  return (
    <section
      role="alertdialog"
      aria-labelledby="preregister-cancel-title"
      className="flex flex-col gap-12 rounded-16 border-1 border-solid border-negative bg-negative p-20 mobile:p-16"
    >
      <p
        id="preregister-cancel-title"
        className="text-body1 font-bold text-neutral-primary"
      >
        {isWithdrawal
          ? '선택한 대기 신청을 철회하시겠습니까? 철회한 대기 신청은 복구할 수 없습니다.'
          : '선택한 사전등록 신청을 취소하시겠습니까? 취소한 신청은 복구할 수 없습니다.'}
      </p>
      {isParty && (
        <DialogNote>
          대표자는 동행자가 남아 있으면 혼자 취소할 수 없어 같은 일행을 함께
          취소합니다. 동행자만 취소하려면 동행자 행에서 취소하세요.
        </DialogNote>
      )}
      {party.isError ? (
        <SectionError
          message={getPreregisterErrorMessage(
            party.error,
            '같은 일행을 불러오지 못했습니다.',
          )}
          onRetry={() => party.refetch()}
        />
      ) : !targets ? (
        <div className="flex justify-center py-12">
          <Loading />
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-4">
            {targets.map((target) => (
              <li
                key={target.id}
                className="text-label1 font-regular text-neutral-primary"
              >
                {target.name ?? '이름 없음'} · {RELATION_LABEL[target.relation]}
                {target.relation === 'PARTY' && ` ${target.applicants}명`}
              </li>
            ))}
          </ul>
          <p className="text-label1 font-bold text-neutral-primary">
            총 {people}명
          </p>
        </>
      )}
      <div className="flex gap-8 [&>*]:flex-1">
        <Button
          appearance="outlined"
          color="assistive"
          size="medium"
          disabled={cancellation.isPending}
          onClick={() => setIsConfirming(false)}
        >
          취소
        </Button>
        <Button
          color="negative"
          size="medium"
          disabled={!targets || cancellation.isPending}
          onClick={handleConfirm}
        >
          {cancellation.isPending ? `${action} 중...` : '확인'}
        </Button>
      </div>
    </section>
  );
};

/** 목록 행의 key 로 한 행을 다시 조회한다. 참가자 행은 User 현재 정보, 예약 행은 제출 당시 스냅샷을 보여 준다 */
const PreregisterDetailModal = ({
  expoId,
  rowKey,
  sessionLabel,
  onClose,
}: PreregisterDetailModalProps) => {
  const { data, error, isLoading, isError, refetch } = usePreregisterDetail(
    expoId,
    rowKey,
  );

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center py-40">
          <Loading />
        </div>
      );
    }
    if (isError || !data) {
      return (
        <SectionError
          message={getPreregisterErrorMessage(
            error,
            '사전등록 상세를 불러오지 못했습니다.',
          )}
          onRetry={() => refetch()}
        />
      );
    }
    const row = toPreregisterRow(data);
    // 서버가 User 현재 답변을 { answers, questions } 로 주지만 answers 는 문항 제목이 키라 질문과 짝짓지 않고 그대로 보여 준다
    const participantInfo = data.participant?.information as {
      answers?: Record<string, unknown> | null;
    } | null;
    return (
      <>
        <DialogSection
          title={row.isReservation ? '대기·처리중 일행 (대표자)' : '참가자'}
        >
          <dl className="flex flex-col gap-10">
            <DialogField label="이름">{row.name ?? '-'}</DialogField>
            {!row.isReservation && (
              <DialogField label="구분">
                {row.relation === 'REPRESENTATIVE' ? '대표자' : '동행자'}
              </DialogField>
            )}
            {row.isReservation && (
              <DialogField label="일행 인원">
                {`${row.applicants}명`}
              </DialogField>
            )}
            <DialogField label="직업">
              {row.occupation ? OCCUPATION_LABEL[row.occupation] : '-'}
            </DialogField>
            <DialogField label="개인 번호">
              {row.phoneNumber ?? '없음'}
            </DialogField>
            {data.participant && (
              <DialogField label="대표 수신 번호">
                {data.participant.notificationPhoneNumber ?? '없음'}
              </DialogField>
            )}
          </dl>
          {row.isReservation && (
            <DialogNote>
              User 저장 전이라 참가자 ID와 QR이 없습니다. 동행자는 아래 제출
              당시 답변으로 확인합니다.
            </DialogNote>
          )}
        </DialogSection>

        <DialogSection title="신청">
          <dl className="flex flex-col gap-10">
            <DialogField label="회차">
              {sessionLabel(row.sessionId)}
            </DialogField>
            <DialogField label="상태">
              {PREREGISTER_STATUS_LABEL[row.status]}
            </DialogField>
            {row.cancellationActor && (
              <DialogField label="취소 처리">
                {`${row.cancellationActor}${row.cancelledAt ? ` · ${formatDateTime(row.cancelledAt)}` : ''}`}
              </DialogField>
            )}
            <DialogField label="신청일시">
              {row.createdAt ? formatDateTime(row.createdAt) : '기록 없음'}
            </DialogField>
            <DialogField label="행 ID">
              {<span className="break-all">{data.key}</span>}
            </DialogField>
          </dl>
        </DialogSection>

        {data.participant && (
          <DialogSection title="참가자 등록 답변 (현재)">
            <AnswerList
              questions={null}
              answers={participantInfo?.answers ?? null}
              currentInfo
            />
          </DialogSection>
        )}

        {data.reservation && (
          <DialogSection title="제출 당시 답변">
            <AnswerList
              questions={data.reservation.questions ?? null}
              answers={parseInformationJson(data.reservation.informationJson)}
            />
          </DialogSection>
        )}

        {isPreregisterCancellable(row) && (
          <CancelSection key={row.id} expoId={expoId} row={row} />
        )}
      </>
    );
  };

  return (
    <RegistrationDialog
      titleId="preregister-detail-title"
      title="사전등록 상세"
      closeOnOverlayClick
      onClose={onClose}
    >
      {renderBody()}
    </RegistrationDialog>
  );
};

export default PreregisterDetailModal;
