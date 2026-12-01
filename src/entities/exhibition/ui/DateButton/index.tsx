import React, { forwardRef } from 'react';

const DateButton = forwardRef<
  HTMLButtonElement,
  {
    date: string;
    onClick?: () => void;
    selected?: boolean;
  }
>(({ date, onClick, selected }, ref) => {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-fit whitespace-nowrap rounded-12 border-1 border-solid px-10 py-8 text-label1 font-regular transition-colors duration-150 focus-visible:shadow-ring ${
        selected
          ? 'border-brand bg-brand text-static-white'
          : 'border-neutral-secondary bg-neutral-primary text-brand'
      }`}
    >
      {date}
    </button>
  );
});

DateButton.displayName = 'DateButton';

export default DateButton;
