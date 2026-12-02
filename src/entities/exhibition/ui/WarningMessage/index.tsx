import { Icon } from '@/shared/ui';

const WarningMessage = ({ text }: { text: string }) => {
  return (
    <p className="flex items-center gap-6 text-label2 font-regular text-neutral-tertiary">
      <Icon name="circleExclamation" size={16} className="shrink-0" />
      {text}
    </p>
  );
};

export default WarningMessage;
