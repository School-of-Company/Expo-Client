# Design System

> 출처: Figma `Wanted Design System (Community) 복사` (fileKey `JU8SEkha6W0LvQDowKqaqp`)
> 정리일: 2026-11-27
>
> **메인(브랜드) 컬러는 이 문서에서 다루지 않습니다.** Figma의 `Brand` / `Primary` 토큰(Blue 계열)이 쓰이는 자리는 모두 **프로젝트의 `main-*` 색상**으로 대체합니다. 아래 표에서 `{brand}` 로 표기된 부분이 그 자리입니다.

## 목차

1. [Figma 파일 구조](#1-figma-파일-구조)
2. [Color](#2-color)
3. [Typography](#3-typography)
4. [Spacing · Radius · Dimension](#4-spacing--radius--dimension)
5. [Elevation (Shadow) · Effect](#5-elevation-shadow--effect)
6. [Grid · Breakpoint · Layout](#6-grid--breakpoint--layout)
7. [Element (Interaction · Gradient · Ratio · Safe Area)](#7-element)
8. [Icon](#8-icon)
9. [Component](#9-component)
10. [컴포넌트 제작 원칙](#10-컴포넌트-제작-원칙)
11. [코드에서 쓰는 법](#11-코드에서-쓰는-법)

---

## 1. Figma 파일 구조

| 구분      | 페이지                 | 내용                                                                                             |
| --------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| Component | `1 Theme`              | Icon, Logo                                                                                       |
|           | `2 Element`            | Basic(Ratio), Spacing(Safe Area), Decorate(Gradient, Interaction)                                |
|           | `3 Component`          | Layout · Action · Selection and Input · Content · Loading · Navigation · Feedback · Presentation |
|           | `Resource`             | 내부용 배지, 측정(Inspect) 도구                                                                  |
| Guideline | `⓪ Foundation`         | Color(Atomic / Semantic), Typography, Grid                                                       |
|           | `① Theme`              | Icon, Logo 사용 가이드                                                                           |
|           | `② Element`            | Basic, Spacing, Decorate 사용 가이드                                                             |
|           | `③ Component`          | 컴포넌트 가이드                                                                                  |
|           | `Ⓜ Makers' Principle` | 컴포넌트 제작·배포 원칙                                                                          |

### Variable 컬렉션

| 컬렉션                  | 모드                                              | 변수 수 | 용도                  |
| ----------------------- | ------------------------------------------------- | ------- | --------------------- |
| `Atomic`                | 1                                                 | 207     | 원시 팔레트           |
| `Theme`                 | Light / Dark                                      | 82      | 시멘틱 컬러           |
| `Spacing`               | 1                                                 | 18      | 간격                  |
| `Radius`                | 1                                                 | 12      | 모서리                |
| `Dimension`             | 1                                                 | 13      | 아이콘·요소 크기      |
| `Component`             | Mobile / Desktop                                  | 6       | 플랫폼별 값           |
| `❖ Frame`               | Small / Medium / Large / XLarge                   | 3       | 프레임 radius·padding |
| `❖ Modal`               | None / Medium / Large / XLarge                    | 16      | 모달 여백·크기        |
| `❖ Form Control Status` | Normal / Negative / Positive                      | 6       | 입력 상태별 색        |
| `❖ Form Control Size`   | Large / Medium                                    | 1       | 입력 크기             |
| `❖ Form Control Group`  | Longest / 64 / 80 / 96 / 120                      | 2       | 라벨 너비             |
| `❖ Content Badge`       | Cyan / Lime / Light Blue / Violet / Purple / Pink | 3       | 배지 강조색           |

---

## 2. Color

컬러는 **Atomic(원시 팔레트)** → **Semantic(의미 토큰)** 두 층으로 나뉩니다. 화면에서는 Semantic 토큰만 씁니다. Atomic 값은 Semantic 토큰을 정의할 때만 참조합니다.

### 2.1 Atomic 팔레트 (Blue 제외)

명도 단계는 0(검정) ~ 100(흰색)입니다.

#### Common

| 0         | 100       |
| --------- | --------- |
| `#000000` | `#FFFFFF` |

#### Neutral

| 5         | 10        | 15        | 20        | 22        | 30        | 40        | 50        | 60        | 70        | 80        | 90        | 95        | 99        |
| --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| `#0F0F0F` | `#171717` | `#1C1C1C` | `#2A2A2A` | `#303030` | `#474747` | `#5C5C5C` | `#737373` | `#8A8A8A` | `#9B9B9B` | `#B0B0B0` | `#C4C4C4` | `#DCDCDC` | `#F7F7F7` |

#### Cool Neutral (UI 기본 회색)

| 단계 | 값        | 단계 | 값        |
| ---- | --------- | ---- | --------- |
| 5    | `#0F0F10` | 50   | `#70737C` |
| 7    | `#141415` | 60   | `#878A93` |
| 10   | `#171719` | 70   | `#989BA2` |
| 15   | `#1B1C1E` | 80   | `#AEB0B6` |
| 17   | `#212225` | 90   | `#C2C4C8` |
| 20   | `#292A2D` | 95   | `#DBDCDF` |
| 22   | `#2E2F33` | 96   | `#E1E2E4` |
| 23   | `#333438` | 97   | `#EAEBEC` |
| 25   | `#37383C` | 98   | `#F4F4F5` |
| 30   | `#46474C` | 99   | `#F7F7F8` |
| 40   | `#5A5C63` |      |           |

#### 상태·강조 팔레트

| 단계 | Red       | Red Orange | Orange    | Lime      | Green     | Cyan      | Light Blue | Violet    | Purple    | Pink      |
| ---- | --------- | ---------- | --------- | --------- | --------- | --------- | ---------- | --------- | --------- | --------- |
| 10   | `#3B0101` | `#290F00`  | `#361E00` | `#112900` | `#00240C` | `#00252B` | `#002130`  | `#11024D` | `#290247` | `#3D0133` |
| 20   | `#730303` | `#592100`  | `#663A00` | `#225200` | `#004517` | `#004854` | `#004261`  | `#23098F` | `#580A7D` | `#730560` |
| 30   | `#B00C0C` | `#913500`  | `#9C5800` | `#347D00` | `#006E25` | `#006F82` | `#006796`  | `#3A16C9` | `#861CB8` | `#A81690` |
| 40   | `#E52222` | `#C94A00`  | `#D47800` | `#48AD00` | `#009632` | `#0098B2` | `#008DCF`  | `#4F29E5` | `#AD36E3` | `#D331B8` |
| 50   | `#FF4242` | `#FF5E00`  | `#FF9200` | `#58CF04` | `#00BF40` | `#00BDDE` | `#00AEFF`  | `#6541F2` | `#CB59FF` | `#F553DA` |
| 60   | `#FF6363` | `#FF7B2E`  | `#FFA938` | `#6BE016` | `#1ED45A` | `#28D0ED` | `#3DC2FF`  | `#7D5EF7` | `#D478FF` | `#FA73E3` |
| 70   | `#FF8C8C` | `#FF9B61`  | `#FFC06E` | `#88F03E` | `#49E57D` | `#57DFF7` | `#70D2FF`  | `#9E86FC` | `#DE96FF` | `#FF94ED` |
| 80   | `#FFB5B5` | `#FFBD96`  | `#FFD49C` | `#AEF779` | `#7DF5A5` | `#8AEDFF` | `#A1E1FF`  | `#C0B0FF` | `#E9BAFF` | `#FFB8F3` |
| 90   | `#FED5D5` | `#FED9C4`  | `#FEE6C6` | `#CCFCA9` | `#ACFCC7` | `#B5F4FF` | `#C4ECFE`  | `#DBD3FE` | `#F2D6FF` | `#FED3F7` |
| 95   | `#FEECEC` | `#FEEEE5`  | `#FEF4E6` | `#E6FFD4` | `#D9FFE6` | `#DEFAFF` | `#E5F6FE`  | `#F0ECFE` | `#F9EDFF` | `#FEECFB` |
| 99   | `#FFFAFA` | `#FFFAF7`  | `#FFFCF7` | `#F8FFF2` | `#F2FFF6` | `#F7FEFF` | `#F7FDFF`  | `#FBFAFF` | `#FEFBFF` | `#FFFAFE` |

중간 단계: Red Orange 48 `#F55A00` · Orange 39 `#D17600` · Lime 37 `#429E00` · Violet 45 `#5B37ED` · Pink 46 `#E846CD`

### 2.2 Semantic 토큰 (Light / Dark)

토큰 이름 규칙: `--semantic-{category}-{role}-{level}` (예: `--semantic-foreground-neutral-primary`)
`@0.88` 처럼 붙은 값은 불투명도입니다.

#### Static (테마와 무관한 고정색)

| 토큰           | Light     | Dark      | 용도                 |
| -------------- | --------- | --------- | -------------------- |
| `static-white` | `#FFFFFF` | `#FFFFFF` | 테마와 관계없이 흰색 |
| `static-black` | `#000000` | `#000000` | 테마와 관계없이 검정 |

#### Background (페이지 배경)

| 토큰                           | Light                     | Dark                      | 용도                                             |
| ------------------------------ | ------------------------- | ------------------------- | ------------------------------------------------ |
| `background-neutral-primary`   | `#FFFFFF`                 | Cool Neutral 15 `#1B1C1E` | 기본 배경                                        |
| `background-neutral-secondary` | Cool Neutral 99 `#F7F7F8` | Cool Neutral 5 `#0F0F10`  | 기본 배경과 구분이 필요하거나 중요도가 낮은 배경 |

#### Surface (요소 면)

| 토큰                                     | Light                     | Dark                      | 용도                                                           |
| ---------------------------------------- | ------------------------- | ------------------------- | -------------------------------------------------------------- |
| `surface-neutral-primary`                | `#FFFFFF`                 | `#1B1C1E`                 | 기본 면                                                        |
| `surface-neutral-secondary`              | `#70737C@0.08`            | `#70737C@0.22`            | 일반 요소의 배경 구분 (Fill)                                   |
| `surface-neutral-tertiary`               | `#70737C@0.05`            | `#70737C@0.12`            | 더 옅은 배경 구분                                              |
| `surface-neutral-strong`                 | `#70737C@0.16`            | `#70737C@0.28`            | 작은 요소에서 배경을 확실히 구분                               |
| `surface-neutral-inverse`                | Cool Neutral 15           | `#FFFFFF`                 | 반전 테마의 배경                                               |
| `surface-brand-primary / strong / heavy` | `{brand}`                 | `{brand}`                 | 브랜드 면 (기본 / hover / pressed)                             |
| `surface-brand-subtle`                   | `{brand}@0.05`            | `{brand}@0.05`            | 아주 옅은 브랜드 배경                                          |
| `surface-elevated-primary`               | `#FFFFFF`                 | Cool Neutral 17 `#212225` | Modal처럼 층위가 생기는 View의 배경                            |
| `surface-elevated-secondary`             | Cool Neutral 99           | Cool Neutral 7 `#141415`  | 층위 View 안에서 배경 구분                                     |
| `surface-disable-primary`                | Cool Neutral 98 `#F4F4F5` | Cool Neutral 22 `#2E2F33` | 상호작용 불가 요소의 배경                                      |
| `surface-positive-primary`               | `#00BF40@0.08`            | `#1ED45A@0.08`            | 성공 상태 배경                                                 |
| `surface-cautionary-primary`             | `#FF9200@0.08`            | `#FFA938@0.08`            | 주의 상태 배경                                                 |
| `surface-negative-primary`               | `#FF4242@0.08`            | `#FF6363@0.08`            | 오류 상태 배경                                                 |
| `surface-negative-strong`                | `#FF4242@0.12`            | `#FF6363@0.22`            | 강한 오류 배경                                                 |
| `surface-accent-{color}`                 | `{color}50@0.08`          | `{color}60@0.08`          | 강조색 옅은 배경 (lime, cyan, lightBlue, violet, purple, pink) |
| `surface-accent-{color}Opaque`           | `{color}/50`              | `{color}/60`              | 강조색 불투명 배경                                             |

#### Foreground (텍스트·아이콘)

| 토큰                            | Light                     | Dark                      | 용도                                                     |
| ------------------------------- | ------------------------- | ------------------------- | -------------------------------------------------------- |
| `foreground-neutral-strong`     | `#000000`                 | `#FFFFFF`                 | 가장 강한 강조                                           |
| `foreground-neutral-primary`    | Cool Neutral 10 `#171719` | Cool Neutral 99 `#F7F7F8` | 기본 본문 (Label Normal)                                 |
| `foreground-neutral-secondary`  | `#2E2F33@0.88`            | `#C2C4C8@0.88`            | Alternative보다 가시성이 높아야 할 때 (Label Neutral)    |
| `foreground-neutral-tertiary`   | `#37383C@0.61`            | `#AEB0B6@0.61`            | 부가 정보 (Label Alternative)                            |
| `foreground-neutral-quaternary` | `#37383C@0.28`            | `#AEB0B6@0.28`            | 흐리지만 알아야 하는 내용, placeholder (Label Assistive) |
| `foreground-neutral-inverse`    | Cool Neutral 99           | Cool Neutral 10           | 반전 테마의 본문                                         |
| `foreground-disable-primary`    | `#37383C@0.16`            | `#989BA2@0.16`            | 비활성 텍스트                                            |
| `foreground-inactive-primary`   | Cool Neutral 70 `#989BA2` | Cool Neutral 40 `#5A5C63` | 활성화 가능하지만 현재 비활성인 요소                     |
| `foreground-brand-primary`      | `{brand}`                 | `{brand}`                 | 브랜드 텍스트·아이콘                                     |
| `foreground-brand-inverse`      | `{brand}`                 | `{brand}`                 | 반전 테마의 강조 요소                                    |
| `foreground-positive-primary`   | Green 50 `#00BF40`        | Green 60 `#1ED45A`        | 긍정 상태                                                |
| `foreground-cautionary-primary` | Orange 50 `#FF9200`       | Orange 60 `#FFA938`       | 주의 상태                                                |
| `foreground-negative-primary`   | Red 50 `#FF4242`          | Red 60 `#FF6363`          | 오류 상태                                                |
| `foreground-negative-strong`    | Red 40 `#E52222`          | Red 60                    | 경고를 강조해야 할 때                                    |
| `foreground-accent-lime`        | Lime 37                   | Lime 50                   | 강조 텍스트                                              |
| `foreground-accent-cyan`        | Cyan 40                   | Cyan 50                   |                                                          |
| `foreground-accent-lightBlue`   | Light Blue 40             | Light Blue 50             |                                                          |
| `foreground-accent-violet`      | Violet 45                 | Violet 70                 |                                                          |
| `foreground-accent-purple`      | Purple 40                 | Purple 60                 |                                                          |
| `foreground-accent-pink`        | Pink 46                   | Pink 60                   |                                                          |

#### Line (선·테두리)

| 토큰                                       | Light                        | Dark            | 용도                                      |
| ------------------------------------------ | ---------------------------- | --------------- | ----------------------------------------- |
| `line-neutral-primary`                     | `#70737C@0.22`               | `#70737C@0.35`  | 기본 선                                   |
| `line-neutral-secondary`                   | `#70737C@0.16`               | `#70737C@0.28`  | 기본보다 옅은 선, 입력창 테두리           |
| `line-neutral-tertiary`                    | `#70737C@0.08`               | `#70737C@0.22`  | 가장 옅은 선                              |
| `line-neutral-primaryOpaque`               | Cool Neutral 96 `#E1E2E4`    | Cool Neutral 25 | 색이 겹치면 안 될 때 (불투명)             |
| `line-neutral-secondaryOpaque`             | Cool Neutral 97 `#EAEBEC`    | Cool Neutral 23 |                                           |
| `line-neutral-tertiaryOpaque`              | Cool Neutral 98 `#F4F4F5`    | Cool Neutral 22 |                                           |
| `line-neutral-strong` _(deprecated)_       | `#70737C@0.52`               | `#C2C4C8@0.52`  |                                           |
| `line-neutral-strongOpaque` _(deprecated)_ | Cool Neutral 80              | Cool Neutral 50 |                                           |
| `line-brand-primary / strong / focus`      | `{brand}@0.28 / 0.43 / 0.12` | 동일 비율       | 브랜드 테두리 / 포커스 테두리 / 포커스 링 |
| `line-positive-primary`                    | `#00BF40@0.43`               | `#1ED45A@0.43`  |                                           |
| `line-cautionary-primary`                  | `#FF9200@0.43`               | `#FFA938@0.43`  |                                           |
| `line-negative-primary`                    | `#FF4242@0.43`               | `#FF6363@0.43`  | 오류 테두리                               |
| `line-negative-strong`                     | `#FF4242@0.52`               | `#FF6363@0.52`  | 오류 포커스 테두리                        |
| `line-negative-focus`                      | `#FF4242@0.12`               | `#FF6363@0.12`  | 오류 포커스 링                            |
| `line-accent-{color}`                      | foreground-accent 색 `@0.43` |                 | 강조색 테두리                             |

#### Effect

| 토큰                           | Light          | Dark           | 용도                |
| ------------------------------ | -------------- | -------------- | ------------------- |
| `effect-dimmer-primary`        | `#171719@0.52` | `#171719@0.74` | 모달 뒤를 어둡게    |
| `effect-transparent-primary`   | `#FFFFFF@0.08` | `#212225@0.61` | 반투명(Chrome) 배경 |
| `effect-transparent-secondary` | `#FFFFFF@0.28` | `#212225@0.61` |                     |

#### Form Control 상태 매핑 (`❖ Form Control Status`)

| 역할         | Normal / Positive             | Negative                      |
| ------------ | ----------------------------- | ----------------------------- |
| Border       | `line-neutral-secondary`      | `line-negative-primary`       |
| Border Focus | `line-brand-strong`           | `line-negative-strong`        |
| Focus Ring   | `line-brand-focus`            | `line-negative-focus`         |
| Content      | `foreground-neutral-primary`  | `foreground-negative-primary` |
| Message      | `foreground-neutral-tertiary` | `foreground-negative-primary` |

#### Content Badge 강조색 (`❖ Content Badge`)

모드(Cyan, Lime, Light Blue, Violet, Purple, Pink)마다 `surface-accent-{color}` / `foreground-accent-{color}` / `line-accent-{color}` 세 개를 한 세트로 씁니다.

---

## 3. Typography

- 글꼴: **Pretendard JP** (한·영·일 지원)
- 7단계 위계, 18개 하위 위계. 굵기는 Regular(400) · Medium(500) · Bold(600, SemiBold)
- 자간은 em 단위입니다.

| 스타일            | 크기 | 행간         | 자간      | 용도                  |
| ----------------- | ---- | ------------ | --------- | --------------------- |
| Display 1         | 56px | 72px (1.286) | -0.0319em | 가장 큰 강조 텍스트   |
| Display 2         | 40px | 52px (1.3)   | -0.0282em |                       |
| Display 3         | 36px | 48px (1.334) | -0.027em  | Title보다 큰 크기     |
| Title 1           | 32px | 44px (1.375) | -0.0253em | 주요 텍스트           |
| Title 2           | 28px | 38px (1.358) | -0.0236em |                       |
| Title 3           | 24px | 32px (1.334) | -0.023em  |                       |
| Heading 1         | 22px | 30px (1.364) | -0.0194em | 섹션 주제 (큰 화면)   |
| Heading 2         | 20px | 28px (1.4)   | -0.012em  | 섹션 주제 (작은 화면) |
| Headline 1        | 18px | 26px (1.445) | -0.002em  | 본문 위에서 강조      |
| Headline 2        | 17px | 24px (1.412) | 0         |                       |
| Body 1 / Normal   | 16px | 24px (1.5)   | 0.0057em  | 기준 본문             |
| Body 1 / Reading  | 16px | 26px (1.625) | 0.0057em  | 긴 글                 |
| Body 2 / Normal   | 15px | 22px (1.467) | 0.0096em  | 대체 본문             |
| Body 2 / Reading  | 15px | 24px (1.6)   | 0.0096em  | 긴 글 (대체)          |
| Label 1 / Normal  | 14px | 20px (1.429) | 0.0145em  | 참고 내용, 입력값     |
| Label 1 / Reading | 14px | 22px (1.571) | 0.0145em  |                       |
| Label 2           | 13px | 18px (1.385) | 0.0194em  | 낮은 위계의 라벨      |
| Caption 1         | 12px | 16px (1.334) | 0.0252em  | 부가 내용             |
| Caption 2         | 11px | 14px (1.273) | 0.0311em  | 가장 낮은 위계        |

규칙:

- **Normal**은 일반 UI, **Reading**은 여러 줄로 길게 읽는 글에 씁니다.
- 각 스타일은 Regular / Medium / Bold 세 굵기로 씁니다. 이름은 `Body 1/Normal - Bold`, `Caption 1/Medium` 형식입니다.

---

## 4. Spacing · Radius · Dimension

### Spacing

**4px 배수**를 기본으로 씁니다. 시각 보정이 필요하면 2px 단위로 조정하고, 불가피할 때만 1px 단위로 조정합니다.
특이한 값이 생기면 개발자에게 이유를 함께 전달합니다. (예: "높이 56px 내비게이션 바깥에 1px 선이 붙어 57px")

| 토큰 | 0   | 2   | 4   | 6   | 8   | 10  | 12  | 14  | 16  | 20  | 24  | 32  | 40  | 48  | 56  | 64  | 72  | 80  |
| ---- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| px   | 0   | 2   | 4   | 6   | 8   | 10  | 12  | 14  | 16  | 20  | 24  | 32  | 40  | 48  | 56  | 64  | 72  | 80  |

플랫폼 값 (`Component` 컬렉션):

| 이름                        | Mobile | Desktop |
| --------------------------- | ------ | ------- |
| Space/Gap/Normal            | 16     | 20      |
| Padding/Card/Tiny           | 4      | 6       |
| Margin/Platform (좌우 여백) | 20     | 20      |
| Width/Viewport/lg           | 1100   | 1100    |
| Width/Viewport/xl           | 1440   | 1440    |

### Radius

| 토큰 | 0   | 4   | 8   | 10  | 12  | 14  | 16  | 20  | 24  | 28  | 32  | full |
| ---- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | ---- |
| px   | 0   | 4   | 8   | 10  | 12  | 14  | 16  | 20  | 24  | 28  | 32  | 9999 |

컴포넌트 크기와 radius의 관계 (Button·Input·Segmented Control에서 공통):

| 요소 높이 | 28  | 32  | 40  | 48  |
| --------- | --- | --- | --- | --- |
| Radius    | 8   | 10  | 12  | 14  |

프레임 프리셋 (`❖ Frame`):

| 모드         | Small | Medium | Large | XLarge |
| ------------ | ----- | ------ | ----- | ------ |
| Radius       | 12    | 14     | 16    | 20     |
| Padding 가로 | 12    | 16     | 20    | 24     |
| Padding 세로 | 4     | 4      | 4     | 8      |

### Dimension (아이콘·요소 크기)

`12 · 14 · 16 · 18 · 20 · 24 · 28 · 32 · 36 · 40 · 48 · 56 · 64`

---

## 5. Elevation (Shadow) · Effect

색은 모두 `rgba(23, 23, 23, a)` (`#171717`) 기준입니다.

| 토큰                   | CSS 값                                                                      | 용도                                                 |
| ---------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------- |
| `shadow-normal-xsmall` | `0 1px 2px -1px rgba(23,23,23,.10)`                                         | 평면에 가깝지만 미세한 구분                          |
| `shadow-normal-small`  | `0 4px 6px -1px rgba(23,23,23,.06), 0 2px 4px -2px rgba(23,23,23,.06)`      | 페이지 위에 떠 있는 요소                             |
| `shadow-normal-medium` | `0 10px 15px -3px rgba(23,23,23,.07), 0 4px 6px -2px rgba(23,23,23,.07)`    | 상호작용 상태에서 강조                               |
| `shadow-normal-large`  | `0 16px 24px -6px rgba(23,23,23,.08), 0 6px 10px -4px rgba(23,23,23,.08)`   | 일시적으로 주요 정보를 띄우는 레이어 (Menu, Popover) |
| `shadow-normal-xlarge` | `0 24px 38px -10px rgba(23,23,23,.12), 0 10px 15px -5px rgba(23,23,23,.10)` | 시선을 완전히 집중시키는 오버레이 (Modal)            |
| `shadow-spread-small`  | `0 0 60px rgba(23,23,23,.10)`                                               | 사방 경계 구분                                       |
| `shadow-spread-medium` | `0 15px 75px rgba(23,23,23,.16)`                                            | 사방 경계 구분 + 강조                                |
| `shadow-ring-normal`   | `0 0 0 4px {brand}@0.12`                                                    | 포커스 링                                            |
| `shadow-ring-negative` | `0 0 0 4px rgba(255,66,66,.12)`                                             | 오류 포커스 링                                       |

기타: `iOS/Materials/Chrome` = background blur 64px

---

## 6. Grid · Breakpoint · Layout

### 아트보드 기준

| 환경        | 크기         | 비고                      |
| ----------- | ------------ | ------------------------- |
| Web Desktop | 1440 × 960px | 일반 브라우저 해상도      |
| Web Mobile  | 375 × 635px  | iPhone X Safari 표시 영역 |
| iOS         | 375 × 812pt  | 최소 375 × 667pt 고려     |
| Android     | 360 × 800dp  | 최소 360 × 640dp 고려     |

### 브레이크포인트

| 이름 | 범위         | 대상        |
| ---- | ------------ | ----------- |
| `xs` | 0 – 767px    | 모바일      |
| `sm` | 768 – 991px  | 태블릿 세로 |
| `md` | 992 – 1199px | 태블릿 가로 |
| `lg` | 1200px –     | 데스크톱    |
| `xl` | 1600px –     | 큰 데스크톱 |

### 컬럼 그리드

거터는 모두 **20px**, 바깥 여백(offset)도 **20px**입니다.

| 환경    | 컬럼 수 | 묶어 쓰는 예      |
| ------- | ------- | ----------------- |
| Mobile  | 2       |                   |
| Tablet  | 3       | 2–3               |
| Desktop | 12      | 1–4, 6–11, 1–3 등 |

### 최대 너비

| 구분                                      | 값                     |
| ----------------------------------------- | ---------------------- |
| 기본(lg) 그리드 최대 너비 (여백 포함)     | 1100px → 콘텐츠 1060px |
| 데스크톱(xl) 그리드 최대 너비 (여백 포함) | 1440px                 |

### 모달 레이아웃 (`❖ Modal`)

| 항목                       | None       | Medium     | Large      | XLarge     |
| -------------------------- | ---------- | ---------- | ---------- | ---------- |
| Width                      | 360        | 360        | 480        | 560        |
| Width Min / Max            | 320 / 1060 | 320 / 1060 | 320 / 1060 | 320 / 1060 |
| Popup Max Height           | 760        | 760        | 760        | 760        |
| Radius                     | 12         | 24         | 24         | 24         |
| Sheet Radius (바텀시트)    | 32         | 32         | 32         | 32         |
| Navigation 여백            | 20         | 24         | 24         | 24         |
| Content 여백 (가로 / 세로) | 24 / 20    | 28 / 24    | 28 / 24    | 28 / 24    |
| Action 여백 (가로 / 세로)  | 20 / 20    | 24 / 20    | 24 / 20    | 24 / 20    |
| Tool/Tab 여백              | 12         | 12         | 16         | 20         |

### Form Control 라벨 너비 (`❖ Form Control Group`)

라벨을 왼쪽(Leading)에 둘 때 라벨 너비를 `64 / 80 / 96 / 120px` 중에서 고르거나, `Longest`(가장 긴 라벨에 맞춤)를 씁니다.

---

## 7. Element

### Interaction (상태 레이어)

상호작용 요소 위에 `#171719` 레이어를 덮고 불투명도로 상태를 표시합니다.

| 강도       | Normal | Hovered | Focused | Pressed |
| ---------- | ------ | ------- | ------- | ------- |
| Light      | 0      | 0.0375  | 0.06    | 0.09    |
| **Normal** | 0      | 0.05    | 0.08    | 0.12    |
| Strong     | 0      | 0.075   | 0.12    | 0.18    |

사용 규칙:

- 부모 프레임 안에서 `absolute`로 두고, 레이어 순서는 가장 앞에 둡니다.
- 부모 크기에 맞춰 늘어나게 하고(Constraint: Scale), 잘라내기가 안 되면 부모와 border-radius를 맞춥니다.

### Gradient

| 종류     | 설명                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------- |
| Solid    | 단색 그라디언트 (Top / Right / Bottom / Left). 끝나지 않은 콘텐츠를 자연스럽게 흐리게 표시        |
| Multiple | 두 가지 색 혼합 그라디언트                                                                        |
| Mask     | 콘텐츠가 자연스럽게 사라지는 마스크. 크기 XSmall 24 · Small 32 · Medium 40 · Large 64 · XLarge 56 |

### Ratio

Figma의 Aspect Ratio가 뒤틀릴 때 대신 쓰는 비율 유지 요소입니다.

- Horizontal (너비 기준): `1:1, 5:4, 4:3, 3:2, 16:10, 1.618:1, 16:9, 2:1, 21:9, 4:5, 3:4, 2:3, 10:16, 1:1.618, 9:16, 1:2, 9:21`
- Vertical (높이 기준): `1:1, 1:2, 2:3, 3:4`

### Safe Area

| 요소   | 플랫폼              | 용도                          |
| ------ | ------------------- | ----------------------------- |
| Status | iOS / Android / Web | 모바일 상단 여백 (Status Bar) |
| Bottom | iOS / Android / Web | 모바일 하단 여백 (Home Bar)   |

컴포넌트에 이미 여백이 있으면 Padding 값을 조정해 맞춥니다.

---

## 8. Icon

| 종류           | 용도                                                          |
| -------------- | ------------------------------------------------------------- |
| **Normal**     | 대부분의 경우. 크기·색 변경 가능                              |
| **Color**      | 지정색이 필요할 때 (소셜 로그인 로고 등)                      |
| **Navigation** | 하단 내비게이션 전용 (Career, Recruit, Social, My Page, Menu) |

변형 규칙 (아이콘 이름 접미사):

- `Fill` – 채워진 형태 (`bell` / `bellFill`)
- `Thick` – 굵은 선 (`check` / `checkThick`)
- `Small` – 작은 크기용으로 다듬은 형태 (`chevronDownSmall`)
- `Tight` – 여백을 줄인 형태 (`chevronLeftTight`, `moreVerticalTight`)

크기 (`Icons Responsive`): XSmall · Small · Medium · Large · XLarge (Dimension 토큰 사용)

사용 규칙:

- 아이콘은 개념을 전달하는 용도로만 씁니다. 상호작용이 필요하면 **Icon Button**으로 감쌉니다.
- 아이콘 자체를 입력 요소(체크박스 대용 등)로 쓰지 않습니다.

주요 아이콘 목록: `chevron(Up/Down/Left/Right/Double)`, `arrow(Up/Down/Left/Right/UpRight)`, `close`, `plus`, `minus`, `check`, `search`, `menu`, `more(Horizontal/Vertical)`, `circle(Check/Close/Exclamation/Info/Plus/Question)`, `triangleExclamation`, `bell`, `bookmark`, `heart`, `star`, `calendar`, `clock`, `location`, `lock`, `eye`, `eyeSlash`, `person`, `persons`, `company`, `document`, `folder`, `image`, `camera`, `video`, `mail`, `phone`, `link`, `externalLink`, `share`, `download`, `upload`, `copy`, `trash`, `pencil`, `write`, `filter`, `tune`, `setting`, `refresh`, `home`, `globe`, `ticket`, `tag`, `send`, `logout`, `login` 등 약 190종

---

## 9. Component

크기 표기는 `높이 · padding(세로/가로) · radius · 텍스트 스타일` 순서입니다.

### 9.1 Layout

| 컴포넌트      | 속성                                         | 비고                                    |
| ------------- | -------------------------------------------- | --------------------------------------- |
| **Divider**   | Variant: Normal(1px) / Thick(12px), Vertical | 섹션 구분                               |
| **Essential** | Platform: iOS / Android                      | Status Bar·Home Bar 등 플랫폼 필수 요소 |

### 9.2 Action

#### Button

- Variant: `Solid` / `Outlined`
- Color: `Primary` / `Assistive` / `Negative`
- 옵션: Leading Icon, Trailing Icon, Loading, Icon Only, Disable

| Size   | 높이 | Padding | Radius | 텍스트                |
| ------ | ---- | ------- | ------ | --------------------- |
| Large  | 48   | 13 / 20 | 14     | Body 2/Normal - Bold  |
| Medium | 40   | 10 / 16 | 12     | Label 1/Normal - Bold |
| Small  | 32   | 8 / 12  | 10     | Caption 1/Bold        |
| XSmall | 28   | 6 / 10  | 8      | Caption 1/Bold        |

#### Text Button

배경 없는 텍스트 버튼. Color: Primary / Assistive

| Size   | 높이 | 텍스트                |
| ------ | ---- | --------------------- |
| Medium | 32   | Body 2/Normal - Bold  |
| Small  | 28   | Label 1/Normal - Bold |

#### Icon Button

| 종류               | 크기                                        | 비고                                                   |
| ------------------ | ------------------------------------------- | ------------------------------------------------------ |
| Normal (배경 없음) | XLarge 36 · Large 32 · Medium 28 · Small 24 | Interaction Effect: Highlight / Dim / None, Badge 옵션 |
| Solid (원형)       | Medium 40 · Small 32 · Custom 28            | radius full                                            |
| Outlined (원형)    | Medium 40 · Small 32 · Custom 28            | 1px 테두리, radius full                                |
| Background         | –                                           | Alternative 배경 옵션                                  |

#### Chip

- Variant: Solid / Outlined, Active, Disable
- Leading / Trailing Content 슬롯

| Size   | 높이 | Padding | Radius | 텍스트                  |
| ------ | ---- | ------- | ------ | ----------------------- |
| Large  | 40   | 10 / 12 | 12     | Label 1/Normal - Medium |
| Medium | 36   | 9 / 10  | 10     | Label 2/Medium          |
| Small  | 32   | 8 / 8   | 10     | Caption 1/Medium        |
| XSmall | 24   | 5 / 6   | 8      | Caption 2/Medium        |

#### Toggle Icon

아이콘 하나로 on/off를 전환 (예: 북마크, 좋아요). Active: True / False

#### Action Area

화면 하단 고정 버튼 영역.

| Variant            | 구성                         |
| ------------------ | ---------------------------- |
| Strong             | 주 버튼 강조 (Primary Solid) |
| Neutral            | 중립 버튼 조합               |
| Compact (Web only) | 한 줄 압축형                 |
| Cancel             | 취소형                       |

옵션: Sub Action, Alternative Action, Caption, Sticky, Divider, Extra Content(Summary / Information / Checkmark / Chip 프리셋)

### 9.3 Selection and Input

#### Text Field

| Size   | 높이 | 바깥 padding | Radius | 텍스트                   | 아이콘 |
| ------ | ---- | ------------ | ------ | ------------------------ | ------ |
| Large  | 48   | 8            | 14     | Body 2/Normal - Regular  | 24     |
| Medium | 40   | 6            | 12     | Label 1/Normal - Regular | 20     |

- Status: Normal / Positive / Negative (테두리·포커스 색은 [Form Control 상태 매핑](#form-control-상태-매핑--form-control-status) 사용)
- 상태: Active(값 입력됨), Focus, Disable
- Trailing Content: Badge / Icon Button / Text / Icon / Timer / 글자 수 / Custom
- Trailing Button: 입력창 옆 버튼 (예: 인증번호 전송)

#### Text Area

| Size   | 최소 높이 | Padding | Radius | 텍스트                    |
| ------ | --------- | ------- | ------ | ------------------------- |
| Large  | 116       | 12      | 14     | Body 2/Reading - Regular  |
| Medium | 108       | 12      | 12     | Label 1/Reading - Regular |

- Resize: Normal / Limit / Fixed
- 하단 영역(Bottom)에 Leading / Trailing Content 슬롯 (Segmented Control, Icon Button, Button, Content Badge 등)

#### Select

Text Field와 같은 크기 체계 (Large 48 · r14 / Medium 40 · r12).
Render: Text / Chip(다중 선택), Overflow, Menu 펼침

#### Form Control

라벨 + 입력 + 도움말을 묶는 래퍼.

| Size   | 라벨 텍스트           | 라벨-입력 간격 |
| ------ | --------------------- | -------------- |
| Large  | Label 1/Normal - Bold | 8              |
| Medium | Label 2/Bold          | 8              |

- Label Placement: Top / Leading
- Required 표시, Footer(글자 수 등)
- 하단 메시지: Helper Text / Success Message / Invalid Message
- Input 슬롯: TextField / TextArea / Select / Slot

#### Checkbox · Radio · Check Mark

| 컴포넌트   | Size           | 컨트롤 크기 | Box                      | 텍스트                   |
| ---------- | -------------- | ----------- | ------------------------ | ------------------------ |
| Checkbox   | Medium         | 24          | 18 · r5 · 1.5px 테두리   | Body 2/Normal - Regular  |
|            | Small          | 20          | 16 · r5                  | Label 1/Normal - Regular |
| Radio      | Medium         | 24          | 20 · 원형 · 1.5px 테두리 | Body 2/Normal - Regular  |
|            | Small          | 20          | 16 · 원형                | Label 1/Normal - Regular |
| Check Mark | Medium / Small | 24 / 20     | 체크 표시만              |                          |

- 컨트롤과 라벨 사이 간격 8px
- Checkbox State: Unchecked / Checked / Indeterminate
- Tight: 터치 영역 여백 제거
- 터치 영역(Interaction): Medium 32 / Small 28 원형

#### Switch

| Size   | 크기    | Padding | Thumb |
| ------ | ------- | ------- | ----- |
| Medium | 52 × 32 | 4       | 24    |
| Small  | 39 × 24 | 3       | 18    |

Platform: Normal / iOS

#### Segmented Control

| Size   | 높이 | 바깥 padding | Radius | 텍스트                  |
| ------ | ---- | ------------ | ------ | ----------------------- |
| Large  | 48   | 4            | 14     | Body 2/Normal - Medium  |
| Medium | 40   | 4            | 12     | Label 1/Normal - Medium |
| Small  | 32   | 4            | 10     | Caption 1/Medium        |

2~6개 세그먼트, Leading Icon, Icon Only

#### Framed Style

카드형 선택지 (Checkbox / Radio를 감싼 큰 프레임). radius 14, Selected / Disabled / Status(Normal, Negative), Shadow 옵션

### 9.4 Content

#### Content Badge

| Size   | 높이 | Padding | Radius | 텍스트           |
| ------ | ---- | ------- | ------ | ---------------- |
| Medium | 28   | 5 / 8   | 10     | Label 2/Medium   |
| Small  | 24   | 4 / 6   | 8      | Caption 1/Medium |
| XSmall | 20   | 3 / 6   | 8      | Caption 2/Medium |

Variant: Solid / Outlined · Color: Neutral / Accent(Cyan, Lime, Light Blue, Violet, Purple, Pink) · Leading / Trailing Icon

#### Avatar

| Size | XSmall | Small | Medium | Large | XLarge |
| ---- | ------ | ----- | ------ | ----- | ------ |
| px   | 24     | 32    | 40     | 48    | 56     |

Variant: Person(원형) / Company / Academy · Placeholder · Push Badge · Avatar Group(XSmall, Small)

#### Thumbnail

이미지 + 1px 테두리(`line-neutral-tertiary` 계열) + Overlay(Playtime, Custom). Radius 옵션

#### List Cell

| Vertical Padding | None | Small | Medium | Large |
| ---------------- | ---- | ----- | ------ | ----- |
| 높이 (1줄)       | 24   | 40    | 48     | 56    |

- 텍스트: Body 2/Normal - Medium, 요소 간격 8
- Variant: Inset(radius 16 인터랙션) / Full(radius 0)
- Leading Content: Icon / Large Icon / Avatar / Thumbnail / Radio / Checkbox
- Trailing Content: Value / Icon / Icon Button / Text Button / Button / Checkbox / Check / Switch / Content Badge / Toggle Icon
- Description, Divider, Chevron, Selected, Disable, Text Ellipsis

#### Card

| Platform | 크기      | 썸네일    | 썸네일 radius | 텍스트 간격 |
| -------- | --------- | --------- | ------------- | ----------- |
| Desktop  | 240 × 214 | 240 × 160 | 12            | 6           |
| Mobile   | 152 × 164 | 152 × 114 | 12            | 6           |

Title, Caption, Sub Caption, Extra Caption, Top / Bottom Content(Badge list 등), 저장(Toggle Icon), Skeleton 상태
**ListCard**: 썸네일을 왼쪽에 둔 가로형 카드 (Leading / Trailing Content)

### 9.5 Loading

| 컴포넌트             | 속성                                                                             |
| -------------------- | -------------------------------------------------------------------------------- |
| Circular             | 원형 스피너 (Animate)                                                            |
| Skeleton / Text      | 길이 100 · 75 · 50 · 25%, 정렬 Leading / Center / Trailing, Color Normal / White |
| Skeleton / Rectangle | Color Normal / White                                                             |
| Skeleton / Circle    | Color Normal / White                                                             |

### 9.6 Navigation

#### Tab

| Size   | 높이 | 텍스트               |
| ------ | ---- | -------------------- |
| Large  | 56   | Heading 2/Bold       |
| Medium | 48   | Headline 2/Bold      |
| Small  | 40   | Body 2/Normal - Bold |

Resize: Hug / Fill · Horizontal Padding · 최대 8개 탭 · 양 끝 Gradient(스크롤 표시) · Trailing Icon Button

#### Category (가로 스크롤 Chip 목록)

| Size   | 높이 | 텍스트                  |
| ------ | ---- | ----------------------- |
| XLarge | 40   | Label 1/Normal - Medium |
| Large  | 36   | Label 2/Medium          |
| Medium | 32   | Caption 1/Medium        |
| Small  | 24   | Caption 2/Medium        |

Variant: Normal / Alternative · 양 끝 Gradient · Icon Button

#### Pagination

| 컴포넌트                | 속성                                                           |
| ----------------------- | -------------------------------------------------------------- |
| Page Counter (`1 / 5`)  | Medium 34 (Body 2 Bold) · Small 26 (Label 2 Bold), Alternative |
| Pagination / Dots       | Normal / White, Small / Medium                                 |
| Pagination / Navigation | Extended / Compact / Minimize, 앞뒤 말줄임(…)                  |

### 9.7 Feedback

#### Toast

짧은 결과 알림. 335 × 54 · padding 11 / 16 · radius 12 · 간격 12 · Body 2/Normal - Bold
Variant: Normal / Positive / Cautionary / Negative · Leading Icon

#### Snackbar

Toast + 액션 버튼. 335 × 54 · padding 11 / 16 · radius 12 · 간격 32
옵션: Heading, Description, Leading Icon, Close Button

#### Dialog

| Platform | 모달 너비    | Radius | 내용 padding | 액션 padding | 제목            |
| -------- | ------------ | ------ | ------------ | ------------ | --------------- |
| Web      | 335          | 12     | 20           | 0 / 20 / 12  | Headline 1/Bold |
| Android  | 320          | 16     | 28           | 0 / 28 / 20  | Heading 2/Bold  |
| iOS      | 시스템 Alert |        |              |              |                 |

액션 Variant: Normal / Assistive / Negative

#### Push Badge

알림 배지. Variant: Dot / Text / Max Count(`99+`) · Size: XSmall / Small / Medium · Outline Border

### 9.8 Presentation

#### Tooltip

| Size   | 높이(본체) | Padding | Radius | 화살표 | 텍스트                  |
| ------ | ---------- | ------- | ------ | ------ | ----------------------- |
| Medium | 36         | 8 / 12  | 8      | 8px    | Label 1/Normal - Medium |
| Small  | 24         | 5 / 8   | 6      | 6px    | Caption 2/Medium        |

Position: Top / Bottom / Left / Right · Align: Center / Leading / Trailing · Shortcut(Desktop only)

#### Menu

드롭다운 메뉴. 너비 320 · radius 16 · 1px 테두리 · 그림자 · 상하 padding 8 · 좌우 20
Variant: Normal / Radio / Checkbox · Cell Padding: 8px / 12px · 텍스트 Body 2/Normal - Medium
하단 Action Area(높이 56, padding 12) · 스크롤바

#### Auto Complete

입력 자동완성 목록. Variant: Normal / Search / Avatar / Checkbox / Thumbnail · Title · 직접 입력 항목(위 / 아래)

#### Scroll Bar

Size: Medium / Small · 길이 100 / 75 / 50 / 25% · 위치 Top / Center / Bottom

---

## 10. 컴포넌트 제작 원칙

### 상태 표시 (Figma 배경색)

| 상태        | 의미                            |
| ----------- | ------------------------------- |
| Normal      | 개발 완료, 안정적으로 사용 가능 |
| Design Only | 디자인에서만 쓰는 컴포넌트      |
| Resource    | 하위 리소스. 직접 쓰지 않음     |

### 제작 규칙

1. **처음에는 최소 기능으로 만듭니다.** 빠르게 내보내고 문제에 대응합니다.
2. **이름 규칙을 통일합니다.**
   - `Component/Component` (예: `Button/Button`, `Icon/Circle`)
   - 하위 리소스는 `Component/Resource/Component`
   - 상위 위계와 같은 이름의 컴포넌트는 만들지 않습니다.
3. **속성 이름을 일관되게 유지합니다.** 비슷한 컴포넌트의 속성을 이어받습니다.
   - 공통 속성: `Size`(XSmall / Small / Medium / Large / XLarge), `Variant`, `Color`, `Status`(Normal / Positive / Negative), `Disable`, `Active`, `Focus`, `Leading / Trailing Content`
4. **Variant의 토글은 적게 둡니다.** 옵션이 많으면 의미를 파악하기 어렵습니다.
5. 형태·색을 바꾸지 않길 바라는 컴포넌트는 *simplify all instances*를 적용합니다.

### 배포 메시지

- 작은 업데이트도 바로, 짧게 기록합니다.
- 기술 용어 대신 쉬운 문장으로 씁니다.
  - ✗ "Component의 Constraint 속성을 Left Top으로 변경합니다."
  - ✓ "Component의 정렬 속성을 기본값으로 변경합니다."
- 작업 파일에 영향이 없는 업데이트: "잘못된 속성을 바로잡습니다." / "라이브러리를 업데이트합니다."

---

## 11. 코드에서 쓰는 법

이 프로젝트는 디자인 시스템을 **lint로 강제**합니다. [tailwind.config.ts](../tailwind.config.ts)는 theme를 덮어써서 디자인 시스템 토큰만 남겼고, 그 밖의 값은 `npm run lint`(CI 포함)에서 에러가 납니다.

> **지금은 옮기는 중입니다.** 화면을 모두 옮기기 전까지는 아래처럼 동작하고, 마지막 PR에서 위 상태로 바꿉니다.
>
> - `tailwind.config.ts`는 디자인 시스템 토큰을 Tailwind 기본값과 예전 토큰(`LEGACY`) 위에 **더합니다**. 그래서 `text-gray-500`, `text-body2r`, `rounded-sm` 같은 예전 클래스도 아직 동작하고, `no-custom-classname`도 이것들을 잡지 않습니다.
> - 브레이크포인트는 아직 예전 값(`tablet:` ≤1024px, `mobile:` ≤640px)입니다.
> - 아래 lint 규칙은 에러가 아니라 **경고**입니다(`eslint.config.mjs`의 `DS_SEVERITY`).
> - 예전 아이콘 폴더(`shared/assets/icons`, `shared/assets/svg`)와 `CheckBox`, `SmallButton`, `DetailHeaderEditable` 등은 남아 있지만 새 코드에서는 쓰지 않습니다.
>
> 새로 쓰거나 고치는 코드는 처음부터 이 문서의 토큰·컴포넌트만 씁니다.

### 11.1 색

색 값은 [globals.css](../src/shared/styles/globals.css)의 `--ds-*` 변수에 있고, 클래스는 **역할별 유틸리티에서만** 쓸 수 있습니다. 예를 들어 `text-*`에는 Foreground 토큰만, `bg-*`에는 Surface 토큰만 있습니다.

| 유틸리티                                                    | 쓸 수 있는 값                 | 예                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text-` `fill-` `stroke-` `placeholder-` `caret-` `accent-` | Foreground                    | `text-neutral-primary` `text-neutral-secondary` `text-neutral-tertiary` `text-neutral-quaternary` `text-neutral-strong` `text-neutral-inverse` `text-disable` `text-inactive` `text-brand` `text-brand-inverse` `text-positive` `text-cautionary` `text-negative` `text-negative-strong` `text-accent-{color}` `text-static-white` `text-static-black`                                                                                                    |
| `bg-` `from-` `via-` `to-`                                  | Background · Surface · Effect | `bg-background-primary` `bg-background-secondary` `bg-neutral-primary` `bg-neutral-secondary` `bg-neutral-tertiary` `bg-neutral-strong` `bg-neutral-inverse` `bg-brand` `bg-brand-strong` `bg-brand-heavy` `bg-brand-subtle` `bg-elevated-primary` `bg-elevated-secondary` `bg-disable` `bg-positive` `bg-cautionary` `bg-negative` `bg-negative-strong` `bg-negative-solid` `bg-accent-{color}` `bg-accent-{color}-opaque` `bg-dimmer` `bg-static-white` |
| `border-` `divide-` `outline-` `ring-`                      | Line                          | `border`(= neutral-primary) `border-neutral-primary` `border-neutral-secondary` `border-neutral-tertiary` `border-neutral-{…}-opaque` `border-brand`(꽉 찬 브랜드) `border-brand-primary` `border-brand-strong` `border-brand-focus` `border-positive` `border-cautionary` `border-negative` `border-negative-strong` `border-negative-focus` `border-accent-{color}`                                                                                     |

- `{color}`: `lime` `cyan` `light-blue` `violet` `purple` `pink`
- 브랜드색은 프로젝트 메인 컬러 `--color-main-600`에서 만듭니다. Strong·Heavy는 8%·16% 어둡게, Subtle·Line은 같은 색에 불투명도를 준 값입니다.
- `bg-negative-solid`, `border-brand`는 디자인 시스템에 없는 이름입니다. 각각 Foreground/Negative, Surface/Brand 값을 꽉 찬 면·테두리에 쓰려고 추가했습니다.
- canvas나 인쇄 문서처럼 CSS 클래스를 못 쓰는 곳은 [tokens.ts](../src/shared/styles/tokens.ts)의 `CANVAS_COLORS`, `PRINT_COLORS`를 씁니다.

### 11.2 글자

크기 클래스 하나에 행간·자간이 들어 있고, 굵기는 따로 붙입니다.

```tsx
<p className="text-body1 font-regular text-neutral-primary" />
<h2 className="text-heading2 font-bold" />
```

- 크기: `text-display1~3` `text-title1~3` `text-heading1~2` `text-headline1~2` `text-body1` `text-body1-reading` `text-body2` `text-body2-reading` `text-label1` `text-label1-reading` `text-label2` `text-caption1~2`
- 굵기: `font-regular`(400) `font-medium`(500) `font-bold`(600)
- `leading-*`, `tracking-*`는 쓸 수 없습니다(`leading-none`만 허용).

예전 클래스는 이렇게 옮겼습니다.

| 예전                                | 지금                                        |
| ----------------------------------- | ------------------------------------------- |
| `text-h1m` (30)                     | `text-title2 font-medium`                   |
| `text-h2b` / `h2r` (24)             | `text-title3 font-bold` / `font-regular`    |
| `text-h3b` / `h3r` (20)             | `text-heading2 font-bold` / `font-regular`  |
| `text-body1b` / `body1r` (18)       | `text-headline1 font-bold` / `font-regular` |
| `text-body2b` / `body2r` (16)       | `text-body1 font-bold` / `font-regular`     |
| `text-caption1b` / `caption1r` (14) | `text-label1 font-bold` / `font-regular`    |
| `text-caption2b` / `caption2r` (12) | `text-caption1 font-bold` / `font-regular`  |

### 11.3 간격 · 크기 · 모서리 · 그림자

| 항목                         | 클래스                                                                                                                     | 값                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| 간격 (`p` `m` `gap` `space`) | `p-16` 등                                                                                                                  | 0 2 4 6 8 10 12 14 16 20 24 28 32 40 48 56 64 72 80 |
| 80px 넘는 레이아웃 여백      | `pb-[120px]` 등                                                                                                            | 4px 배수 임의값만 허용                              |
| 크기 (`w` `h` `inset` 등)    | `h-48`, `w-[320px]`                                                                                                        | 0~100 사이 2px 단위 키, 그 밖은 임의값 허용         |
| 모서리                       | `rounded-4` `-8` `-10` `-12` `-14` `-16` `-20` `-24` `-28` `-32` `rounded-full` `rounded-none`                             | 높이 28→8, 32→10, 40→12, 48→14                      |
| 그림자                       | `shadow-xsmall` `-small` `-medium` `-large` `-xlarge` `shadow-spread-small` `-medium` `shadow-ring` `shadow-ring-negative` |                                                     |
| 최대 너비                    | `max-w-grid`(1100) `max-w-content`(1060) `max-w-grid-xl`(1440)                                                             |                                                     |
| 브레이크포인트               | `tablet:`(≤1199px) `mobile:`(≤767px)                                                                                       | 데스크톱 기준으로 작성하고 좁은 화면을 덮어씀       |

### 11.4 아이콘

디자인 시스템 아이콘 330종(`1 Theme / Icon / Normal`)만 씁니다.

```tsx
import { Icon } from '@/shared/ui';

<Icon name="chevronDown" />                                   // 24px
<Icon name="trash" size={20} className="text-negative" />      // 색은 text-* 로
<Icon name="close" label="닫기" />                              // 혼자서 뜻을 전할 때만 label
```

- 이름 목록과 타입: [icons.generated.ts](../src/shared/ui/Icon/icons.generated.ts) (`IconName`)
- 모양: `public/icons/{name}.svg`. 쓰는 아이콘 파일만 내려받고 JS 번들에는 들어가지 않습니다.
- 크기(`size`): 12 14 16 18 20 24 28 32 36 40 48 56 64
- 이름 규칙은 [8. Icon](#8-icon)을 따릅니다(`Fill`, `Thick`, `Small`, `Tight`).
- 브랜드 그래픽(로고 등)은 [src/shared/assets/brand](../src/shared/assets/brand)에 둡니다.

### 11.5 lint가 막는 것

| 규칙                                     | 막는 것                                                                                                               |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `tailwindcss/no-custom-classname`        | 설정에 없는 클래스. Tailwind 기본 팔레트(`text-gray-500`, `bg-red-500`), 예전 토큰(`text-body2r`, `rounded-sm`), 오타 |
| `design-system/no-arbitrary-token-value` | 색·글자·모서리·그림자·선 임의값(`text-[13px]`, `bg-[#fff]`, `rounded-[6px]`, `shadow-[…]`), 간격 임의값(`p-[7px]`)    |
| `design-system/no-raw-color`             | 코드에 직접 쓴 `#hex`, `rgb()`, `hsl()`                                                                               |
| `design-system/no-inline-style-token`    | `style={{ color, fontSize, padding, borderRadius, boxShadow … }}`에 고정값 지정                                       |
| `design-system/no-raw-svg`               | `<svg>` 직접 그리기. 예외: Icon 컴포넌트, 브랜드 그래픽, 차트(`HourlyTrendChart`)                                     |
| `no-restricted-imports`                  | 아이콘 라이브러리(`react-icons`, `lucide-react` 등), `.svg` 파일 import, 예전 아이콘 폴더                             |

규칙 코드는 [eslint/design-system.mjs](../eslint/design-system.mjs)에 있습니다. 디자인 시스템에 없는 값이 꼭 필요하면 토큰부터 추가하고, 이 문서에 이유를 함께 적습니다.
