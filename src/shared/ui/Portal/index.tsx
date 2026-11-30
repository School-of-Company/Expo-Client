'use client';

import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

/**
 * 모달 · 확인창 같은 오버레이를 body 바로 아래에 그린다.
 * 페이지 안(sticky · transform · overflow 가 있는 부모)에 그리면 그 부모의 쌓임 순서에 갇혀
 * z-index 를 높여도 뒤의 입력 칸이 오버레이 위로 올라온다.
 * 열린 첫 렌더에 바로 붙여야 useModalDialog 가 대화상자 요소를 잡아 포커스를 옮길 수 있다.
 * 오버레이는 사용자가 열 때(브라우저)만 그려지므로 서버 렌더에서는 그리지 않는다.
 */
const Portal = ({ children }: { children: ReactNode }) =>
  typeof document === 'undefined'
    ? null
    : createPortal(children, document.body);

export default Portal;
