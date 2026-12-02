import SelectDateInput from '@/shared/ui/SelectDateInput';
import SelectTimeInput from '@/shared/ui/SelectTimeInput';
import {
  dateFromString,
  dateToString,
  joinDateTime,
  splitDateTime,
  timeFromString,
  timeToString,
} from '../../lib/dateTime';

export const DATE_PICKER_PORTAL_ID = 'registration-date-picker';

interface DateTimeInputProps {
  /** 'YYYY-MM-DDTHH:mm' */
  value: string | null;
  onChange: (value: string | null) => void;
  size?: 'default' | 'medium' | 'small';
  /** 잠그면 값을 바꿀 수 없고 흐리게 보인다 */
  disabled?: boolean;
  /** 칸 이름(예: 모집 시작). 날짜 · 시간 칸에 '… 날짜' · '… 시간' 으로 붙는다 */
  label?: string;
}

// 날짜 클래스는 shared 입력의 기본 클래스와 같은 요소에 붙어 important 로 덮는다
const SIZE = {
  default: { date: 'px-16 py-12', time: '[&_input]:px-16 [&_input]:py-12' },
  medium: {
    date: '!h-40 !rounded-12 !pl-12 !text-label1',
    time: '[&_input]:!h-40 [&_input]:!rounded-12 [&_input]:!px-12 [&_input]:!text-label1',
  },
  small: {
    date: '!h-34 !text-body1 !font-regular',
    time: '[&_input]:h-34 [&_input]:text-body1 [&_input]:font-regular',
  },
};

/** shared 날짜·시간 입력을 묶은 일시 입력 */
const DateTimeInput = ({
  value,
  onChange,
  size = 'default',
  disabled = false,
  label,
}: DateTimeInputProps) => {
  const { date, time } = splitDateTime(value);

  return (
    <div className="flex w-full gap-8" onClick={(e) => e.stopPropagation()}>
      <div className="flex-[3]">
        <SelectDateInput
          value={dateFromString(date)}
          onChange={(next) =>
            onChange(next ? joinDateTime(dateToString(next), time) : null)
          }
          placeholder="날짜"
          ariaLabel={label && `${label} 날짜`}
          inputClassName={SIZE[size].date}
          portalId={DATE_PICKER_PORTAL_ID}
          disabled={disabled}
        />
      </div>
      <div className={`flex-[2] ${SIZE[size].time}`}>
        <SelectTimeInput
          value={timeFromString(time)}
          onChange={(next) =>
            next && date && onChange(joinDateTime(date, timeToString(next)))
          }
          placeholder="시간"
          ariaLabel={label && `${label} 시간`}
          portalId={DATE_PICKER_PORTAL_ID}
          disabled={disabled}
        />
      </div>
    </div>
  );
};

export default DateTimeInput;
