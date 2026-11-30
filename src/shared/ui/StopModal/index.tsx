import Icon from '../Icon';

export default function StopModal() {
  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-dimmer px-20">
      <div className="flex h-[400px] w-full max-w-[600px] flex-col items-center justify-center gap-40 rounded-20 bg-neutral-primary">
        <Icon name="utilityFill" size={64} className="text-brand" />
        <p className="text-center text-heading2 font-medium text-neutral-primary">
          점검중입니다.
          <br /> 나중에 다시 시도해주세요
        </p>
      </div>
    </div>
  );
}
