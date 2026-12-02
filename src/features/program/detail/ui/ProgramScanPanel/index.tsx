'use client';

import { useState } from 'react';
import { CameraScanner, ManualScanInput } from '@/features/exhibition/check-in';
import { Button, Card, FormField, SectionHeader } from '@/shared/ui';

/** 카메라 스캔과 QR 값 직접 입력. 리더기로 읽은 값은 화면이 따로 받는다 */
const ProgramScanPanel = ({ onScan }: { onScan: (value: string) => void }) => {
  const [isCameraOn, setIsCameraOn] = useState(false);

  return (
    <Card as="div" className="flex flex-col gap-20">
      <SectionHeader
        title="QR 스캔"
        action={
          <Button
            appearance={isCameraOn ? 'solid' : 'outlined'}
            color="primary"
            size="small"
            fullWidth={false}
            leadingIcon="camera"
            onClick={() => setIsCameraOn((prev) => !prev)}
            aria-pressed={isCameraOn}
          >
            {isCameraOn ? '카메라 끄기' : '카메라로 스캔'}
          </Button>
        }
      />
      {isCameraOn && <CameraScanner onScan={onScan} />}
      <FormField
        label="QR 값 직접 입력"
        helper="리더기로 찍은 값이 인식되지 않으면 다시 찍어 주세요."
      >
        <ManualScanInput onSubmit={onScan} />
      </FormField>
    </Card>
  );
};

export default ProgramScanPanel;
