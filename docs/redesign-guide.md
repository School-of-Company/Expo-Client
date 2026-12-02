# 화면 리디자인 가이드

화면을 새로 짜거나 고칠 때 따르는 배치 규칙입니다. 토큰·컴포넌트 스펙은 [design-system.md](design-system.md)에 있습니다.
기준 화면은 **로그인 · 박람회 목록 · 박람회 상세**입니다. 헷갈리면 이 세 화면의 코드를 그대로 따라 합니다.

| 기준 화면   | 파일                                                                                                                                                                                                                                                                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 로그인      | [views/signin/ui/signIn](../src/views/signin/ui/signIn/index.tsx), [entities/signin](../src/entities/signin)                                                                                                                                                                                                                                              |
| 박람회 목록 | [ExpoListContainer](../src/features/exhibition/list/ui/ExpoListContainer/index.tsx), [ExpoListItem](../src/entities/exhibition/ui/ExpoListItem/index.tsx)                                                                                                                                                                                                 |
| 박람회 상세 | [ExhibitionDetailContent](../src/widgets/exhibition/detail/ui/ExhibitionDetailContent/index.tsx), [ExpoDetailLayout](../src/features/exhibition/detail/ui/ExpoDetailLayout/index.tsx), [ExpoActionPanel](../src/features/exhibition/detail/ui/ExpoActionPanel/index.tsx), [ShareFormModal](../src/features/exhibition/detail/ui/ShareFormModal/index.tsx) |

## 1. 원칙

- **기능과 흐름은 그대로 둡니다.** 보이는 정보, 버튼 동작, 이동 경로, API 호출, 상태 로직은 바꾸지 않고 배치·위계·컴포넌트만 바꿉니다.
- **위계를 먼저 정합니다.** 한 화면에서 가장 중요한 것 하나(제목·주요 버튼)를 가장 크게, 나머지는 Card 안에서 묶어 단계적으로 작게 보여 줍니다.
- **흰 카드를 회색 바탕 위에 놓습니다.** 관리자 화면은 `PageLayout`(bg-background-secondary) 안에 `Card`를 쌓습니다.
- **여백은 4px 배수로 리듬을 맞춥니다.** 카드 사이 16(목록) · 24(큰 덩어리), 카드 안쪽 24(모바일 20), 카드 안 요소 사이 16~20, 라벨과 입력 사이 8.
- **한 화면의 주요 버튼(Solid Primary)은 하나**입니다. 나머지는 Outlined Assistive · TextButton · IconButton으로 낮춥니다.

## 2. 페이지 틀

```tsx
<PageLayout header={<Header />}>            {/* 관리자: 회색 바탕, 최대 1100, 좌우 20 */}
  <PageHeader
    back                                      {/* 상위 화면이 있으면 */}
    eyebrow={<Badge tone="brand">…</Badge>}   {/* 선택: 기간·상위 이름 */}
    title="화면 제목"
    description="이 화면에서 하는 일 한 줄"
    actions={<Button size="medium" fullWidth={false}>주요 동작</Button>}
  />
  …카드들
</PageLayout>
```

- 입력 위주 화면(폼 생성 · 설정)은 `PageLayout width="narrow"`(최대 680)를 씁니다.
- 참가자(공개) 화면은 `background="primary"`이고 모바일 우선입니다. 좌우 20, 아래 고정 버튼은 Action Area 형태(흰 바탕 + 위 테두리 + 안전 여백)로 둡니다.
- 박람회 하위 관리 화면(등록/운영 탭 등)은 `PageHeader`의 `eyebrow`에 박람회 이름을 넣어 어디 있는지 알려 줍니다.

## 3. 패턴별 배치

| 패턴               | 배치                                                                                                                                                                                                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **목록(카드)**     | `grid grid-cols-3 gap-20 tablet:grid-cols-2 mobile:grid-cols-1`. 카드는 `w-full`로 칸을 채우고, 높이가 다른 요소는 `min-h`나 `line-clamp`로 맞춥니다.                                                                                                                                                                  |
| **목록(행)**       | `Card padding="none"` + `ul` + 행마다 `px-20 py-16`, 행 사이 `divide-y-1 divide-solid divide-neutral-tertiary`. 오른쪽 끝에 `chevronRightSmall` 또는 동작 버튼.                                                                                                                                                        |
| **표**             | `Card padding="none" className="overflow-hidden"` 안에 표. 머리 행 `bg-neutral-tertiary text-label2 font-bold text-neutral-tertiary`, 칸 `px-16 py-12 text-label1`, 행 사이 선 `border-neutral-tertiary`. 표 위 도구 막대(검색 · 필터 Chip · 버튼)는 카드 안 `px-20 py-16` + 아래 선. 가로로 넘치면 `overflow-x-auto`. |
| **상세(정보)**     | 2단: `grid grid-cols-[minmax(0,1fr)_320px] gap-24 tablet:grid-cols-1`. 오른쪽은 요약·메뉴 카드(`sticky top-88`). 라벨-값은 `dl` 그리드(`grid-cols-[96px_1fr] gap-x-16 gap-y-8`).                                                                                                                                       |
| **폼(입력)**       | 섹션마다 `Card` + `SectionHeader`(제목 · 설명). 안의 필드는 `FormField`로 감싸고 `flex flex-col gap-20`. 2열이 자연스러운 필드(시작·끝)는 `grid grid-cols-2 gap-12 mobile:grid-cols-1`. 저장 버튼은 화면 아래 오른쪽 또는 Action Area.                                                                                 |
| **탭**             | 밑줄 탭: 칸 높이 48, `border-b-2 border-solid`. 선택은 `border-brand text-neutral-primary font-bold`, 비선택은 `border-transparent text-neutral-tertiary font-medium`. 탭 줄 전체 아래에 `border-b-1 border-solid border-neutral-tertiary`. 칩 모양 필터는 `Chip`.                                                     |
| **빈 상태 · 오류** | `EmptyState`(아이콘 · 제목 · 설명 · 버튼). 조회 실패는 `QueryError`. 표 · 목록이 비면 카드 안에 EmptyState.                                                                                                                                                                                                            |
| **불러오는 중**    | 화면 전체는 `Loading`, 카드 · 목록은 같은 모양의 `Skeleton`.                                                                                                                                                                                                                                                           |
| **모달**           | `ModalLayout` 안에 `DialogPanel`(title · description · onClose · footer · size). 버튼은 footer에: 왼쪽 Outlined Assistive(취소) · 오른쪽 Solid Primary(확인), 위험한 동작은 `color="negative"`.                                                                                                                        |
| **상태 표시**      | `Badge`: 성공 positive · 대기/예정 cautionary · 실패/마감 negative · 종료/기타 neutral · 진행/선택 brand.                                                                                                                                                                                                              |
| **숫자 요약(KPI)** | `grid grid-cols-4 gap-16 tablet:grid-cols-2`의 Card. 라벨 `text-label1 text-neutral-tertiary`, 값 `text-title2 font-bold text-neutral-primary`, 보조 `text-caption1`.                                                                                                                                                  |

## 4. 컴포넌트

`@/shared/ui`에서 가져옵니다. 새 공용 컴포넌트가 필요하면 화면 폴더 안에 먼저 만들고, 여러 곳에서 쓰게 되면 `shared/ui`로 옮깁니다.

| 컴포넌트                                               | 쓰는 곳                                                                                                                                                                             |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                                               | `appearance`(solid · outlined) · `color`(primary · assistive · negative) · `size`(large 48 · medium 40 · small 32 · xsmall 28) · `leadingIcon` · `loading` · `fullWidth`(기본 true) |
| `TextButton` · `IconButton`                            | 낮은 위계 동작 · 아이콘만 있는 동작(`label` 필수, `tone`: subtle · negative · brand)                                                                                                |
| `Input` · `TextArea` · `SearchInput` · `FormField`     | 입력. 라벨 · 필수 · 도움말 · 오류는 FormField                                                                                                                                       |
| `ToggleButton` · `Chip` · `Badge`                      | 켜고 끄기 · 필터 · 상태                                                                                                                                                             |
| `Card` · `SectionHeader` · `PageLayout` · `PageHeader` | 틀                                                                                                                                                                                  |
| `DialogPanel`                                          | 모달 내용 (`closeDisabled`: 저장 · 삭제 중 닫기 막기)                                                                                                                               |
| `Tabs`                                                 | 버튼으로 바꾸는 밑줄 탭 (`items` · `value` · `onChange` · `count`). 주소를 바꾸는 탭은 같은 모양의 링크로 그린다                                                                    |
| `Select`                                               | 브라우저 기본 선택 상자 (Text Field 와 같은 48 · 40 크기)                                                                                                                           |
| `TableForm`                                            | 카드 모양 표 (회색 머리 행 · 행 구분선 · 아래 도구 줄)                                                                                                                              |
| `EmptyState` · `Skeleton` · `Loading` · `QueryError`   | 상태                                                                                                                                                                                |
| `Icon`                                                 | 아이콘 (`name`, `size`, 색은 `text-*`)                                                                                                                                              |

## 5. 지키는 규칙

- 토큰 밖 값은 lint가 막습니다(`npx eslint <경로>`). 색은 역할별 클래스(`text-neutral-*`, `bg-neutral-*`, `border-neutral-*`), 글자는 `text-{크기} font-{굵기}`.
- 전역 CSS 리셋 때문에 테두리 · 구분선에는 `border-solid` · `divide-solid`를 같이 씁니다.
- 누르는 요소(버튼 · 링크 · 목록 행 · 칩 · 탭 …)의 올림 · 포커스 · 누름은 상태 레이어 클래스로 통일합니다(Figma Element/Interaction).
  - `interaction`: 올림 5% · 포커스 8% · 누름 12% (기본)
  - `interaction-light` / `interaction-strong`: 약하게 / 강하게 (표 행 · 탭 / 강조 면)
  - `interaction-press`: 자기 hover 색(예: `hover:bg-brand-subtle`)이 있는 요소에 포커스 · 누름만 더함
  - `interaction-halo`: 체크박스 · 라디오 둘레의 둥근 레이어
  - `hover:bg-neutral-tertiary` 같은 손으로 쓴 hover 대신 이 클래스를 씁니다. 레이어는 `::before`를 쓰므로 같은 요소에 `before:`를 함께 쓰지 않습니다. 키보드 포커스에는 `focus-visible:shadow-ring`을 같이 둡니다.
- 반응형은 데스크톱 기준으로 쓰고 `tablet:`(≤1199) → `mobile:`(≤767) 순으로 덮어씁니다. 같은 속성에 둘 다 쓰면 `mobile:`이 이깁니다.
- 밑줄 하나만 필요하면 테두리 대신 `after:` 가상 요소(`after:absolute after:inset-x-0 after:bottom-0 after:h-2`)로 그립니다. `-mb-1` 같은 간격 밖 값은 lint가 막습니다.
- `bg-*/50` 같은 불투명도 수식은 색 토큰(CSS 변수)에 먹지 않습니다. 반투명이 필요하면 토큰(`bg-dimmer`, `bg-brand-subtle` 등)을 씁니다.
- 접근성 속성(`aria-*`, `role`, 44px 누르는 영역 처리, `label`)은 지우지 않고 옮깁니다.
- 뒤로 가기는 `PageHeader back`을 씁니다. 제목 위 줄에 글자 버튼으로 놓여 제목이 아래 카드와 같은 왼쪽 선에서 시작합니다. `eyebrow`가 있으면 그 글이 뒤로 가기 링크의 글이 됩니다.
- 표 칸 정렬: 글자는 왼쪽(기본), 숫자는 오른쪽(`align: 'right'`, tabular-nums), 짧은 상태 배지는 가운데(`align: 'center'`). 모든 칸을 가운데 정렬하지 않습니다.
- 장식 금지: 아이콘을 색 네모·동그라미 칸에 넣지 않고 회색 선 아이콘만 둡니다. 안내 상자는 회색 바탕(`bg-neutral-secondary`)이고 색은 아이콘 하나에만 씁니다. 배지는 꼭 알려야 할 상태에만 씁니다.
- 자주 쓰지 않는 동작과 삭제는 `Menu`(더보기 아이콘 버튼)에 모읍니다. 넓은 표는 `RegistrationTable`의 `mobileRender`로 모바일에서 카드 목록으로 그립니다. 행을 눌러 여는 표는 `TableForm onRowClick`(행 끝 ›)을 씁니다.
