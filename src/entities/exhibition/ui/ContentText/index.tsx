'use client';

import React, { useRef, useState, useEffect } from 'react';
import { SectionHeader, TextButton } from '@/shared/ui';

interface Props {
  title: string;
  content: string;
}

/** 긴 소개 글. 다섯 줄을 넘으면 접고 펼치기를 둔다 */
const ContentText = ({ title, content }: Props) => {
  const [show, setShow] = useState(false);
  const [isExpandable, setIsExpandable] = useState(false);
  const contentRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      setIsExpandable(
        contentRef.current.scrollHeight > contentRef.current.clientHeight + 1,
      );
    }
  }, [content]);

  return (
    <div className="flex flex-col gap-16">
      <SectionHeader title={title} />
      <div className="flex flex-col items-start gap-8">
        <p
          ref={contentRef}
          className={`whitespace-pre-line break-words text-body1-reading font-regular text-neutral-secondary ${
            show ? '' : 'line-clamp-5'
          }`}
        >
          {content}
        </p>
        {isExpandable && (
          <TextButton
            color="assistive"
            size="small"
            trailingIcon={show ? 'chevronUpSmall' : 'chevronDownSmall'}
            aria-expanded={show}
            onClick={() => setShow(!show)}
          >
            {show ? '접기' : '더보기'}
          </TextButton>
        )}
      </div>
    </div>
  );
};

export default ContentText;
