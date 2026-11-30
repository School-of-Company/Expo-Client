import { cva, VariantProps } from 'class-variance-authority';
import Button from '../../Button';

type ActionKeys =
  | 'CheckBadge'
  | 'DeleteBadge'
  | 'PrintBadge'
  | 'exportExcel'
  | 'RouteActions';
type ActionsType<Id> = Partial<Record<ActionKeys, (selectItem: Id) => void>>;

type TableFooterProps<Id> = VariantProps<typeof tableFooterStyles> & {
  num: number;
  text?: string;
  actions?: ActionsType<Id>;
  selectItem: Id | null;
  setSelectItem: React.Dispatch<React.SetStateAction<Id | null>>;
  selectItemBoolean: boolean;
  // 엑셀을 받는 동안 출력 버튼을 막아 같은 요청이 겹치지 않게 한다
  isExporting?: boolean;
};

const tableFooterStyles = cva(
  'flex flex-wrap items-center justify-between gap-12 border-t-1 border-solid border-neutral-tertiary px-20 py-14',
  {
    variants: {
      type: {
        file: '',
        default: '',
        print: '',
        check: '',
        delete: '',
        route: '',
      },
    },
    defaultVariants: {
      type: 'default',
    },
  },
);

const TableFooter = <Id extends string | number>({
  text = '참가자 전체 인원',
  type = 'default',
  actions = {},
  num,
  selectItem,
  setSelectItem,
  selectItemBoolean,
  isExporting = false,
}: TableFooterProps<Id>) => {
  const handleActionClick = (actionKey: ActionKeys) => {
    const isDisabled = selectItemBoolean !== false && selectItem === null;

    if (!isDisabled && actions[actionKey]) {
      actions[actionKey]!(selectItem!);
      setSelectItem(null);
    }
  };

  // 고른 행이 있어야 하는 동작은 고르기 전까지 막아 둔다
  const needsSelection = selectItemBoolean !== false && selectItem === null;

  return (
    <div className={tableFooterStyles({ type })}>
      <p className="flex items-center gap-6 text-label1 font-regular text-neutral-tertiary">
        {text}
        <span className="font-bold text-brand">{num.toLocaleString()}</span>
      </p>

      {type === 'file' && (
        <Button
          appearance="outlined"
          color="assistive"
          size="small"
          fullWidth={false}
          leadingIcon="download"
          loading={isExporting}
          onClick={() => handleActionClick('exportExcel')}
        >
          Excel 출력
        </Button>
      )}

      {type === 'print' && (
        <Button
          appearance="outlined"
          color="assistive"
          size="small"
          fullWidth={false}
          leadingIcon="printer"
          disabled={needsSelection}
          onClick={() => handleActionClick('PrintBadge')}
        >
          QR 출력
        </Button>
      )}

      {type === 'check' && (
        <div className="flex items-center gap-8">
          <Button
            appearance="outlined"
            color="negative"
            size="small"
            fullWidth={false}
            leadingIcon="trash"
            disabled={needsSelection}
            onClick={() => handleActionClick('DeleteBadge')}
          >
            삭제
          </Button>
          <Button
            size="small"
            fullWidth={false}
            leadingIcon="check"
            disabled={needsSelection}
            onClick={() => handleActionClick('CheckBadge')}
          >
            승인
          </Button>
        </div>
      )}

      {type === 'delete' && (
        <Button
          appearance="outlined"
          color="negative"
          size="small"
          fullWidth={false}
          leadingIcon="trash"
          disabled={needsSelection}
          onClick={() => handleActionClick('DeleteBadge')}
        >
          삭제
        </Button>
      )}

      {type === 'route' && (
        <Button
          size="small"
          fullWidth={false}
          trailingIcon="chevronRightSmall"
          disabled={needsSelection}
          onClick={() => handleActionClick('RouteActions')}
        >
          이동
        </Button>
      )}
    </div>
  );
};

export default TableFooter;
