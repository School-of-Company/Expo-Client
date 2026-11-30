import path from 'node:path';
import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import tanstackQuery from '@tanstack/eslint-plugin-query';
import tseslint from '@typescript-eslint/eslint-plugin';
import importPlugin from 'eslint-plugin-import';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import react from 'eslint-plugin-react';
import storybook from 'eslint-plugin-storybook';
import tailwind from 'eslint-plugin-tailwindcss';
import globals from 'globals';
import designSystem from './eslint/design-system.mjs';

/** 디자인 시스템 아이콘 외 아이콘 라이브러리 · 예전 아이콘 폴더 */
/**
 * 디자인 시스템 규칙의 세기. 아직 옮기지 않은 화면이 많아 지금은 경고로 알리고,
 * 화면을 모두 옮기면 'error' 로 올린다.
 */
const DS_SEVERITY = 'warn';

const ICON_IMPORT_MESSAGE =
  '아이콘은 디자인 시스템 아이콘만 씁니다: import { Icon } from "@/shared/ui"';

export default [
  { ignores: ['node_modules/**', '**/dist/**', '.next/**'] },
  js.configs.recommended,
  ...tseslint.configs['flat/recommended'],
  react.configs.flat.recommended,
  prettierRecommended,
  ...storybook.configs['flat/recommended'],
  ...tanstackQuery.configs['flat/recommended'],
  {
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { import: importPlugin },
    settings: {
      react: { version: 'detect' },
      'import/resolver': {
        alias: {
          map: [
            ['@', './src'],
            ['@pages', './src/pages'],
            ['@entities', './src/entities'],
            ['@views', './src/views'],
            ['@widgets', './src/widgets'],
            ['@app', './src/app'],
            ['@shared', './src/shared'],
          ],
          extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
        },
      },
    },
    rules: {
      '@typescript-eslint/no-empty-interface': 'off',
      '@typescript-eslint/no-var-requires': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'react/react-in-jsx-scope': 'off',
      'react/self-closing-comp': ['error', { component: true, html: true }],
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
            'object',
            'type',
          ],
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'prettier/prettier': ['error', { endOfLine: 'auto' }],
      'no-restricted-imports': [
        DS_SEVERITY,
        {
          paths: [
            'lucide-react',
            'react-icons',
            '@heroicons/react',
            '@radix-ui/react-icons',
            'react-feather',
            '@tabler/icons-react',
            '@phosphor-icons/react',
            '@mui/icons-material',
          ].map((name) => ({ name, message: ICON_IMPORT_MESSAGE })),
          patterns: [
            {
              group: [
                '@/shared/assets/icons',
                '@/shared/assets/icons/*',
                '@/shared/assets/svg',
                '@/shared/assets/svg/*',
                'react-icons/*',
                '@heroicons/react/*',
                '@mui/icons-material/*',
                '**/*.svg',
              ],
              message: ICON_IMPORT_MESSAGE,
            },
          ],
        },
      ],
      'react/prop-types': 'off',
    },
  },

  // 디자인 시스템 강제 (docs/design-system.md)
  ...tailwind.configs['flat/recommended'],
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'design-system': designSystem },
    settings: {
      tailwindcss: {
        config: path.join(
          path.dirname(fileURLToPath(import.meta.url)),
          'tailwind.config.ts',
        ),
        callees: ['cva', 'cn', 'clsx', 'classnames', 'twMerge'],
        // tailwind 가 아닌 클래스 (외부 라이브러리 · 전역 CSS)
        whitelist: ['react-datepicker.*', 'group', 'peer'],
      },
    },
    rules: {
      // 정의되지 않은 클래스 = 디자인 시스템에 없는 값 (Tailwind 기본 팔레트 · 예전 토큰 포함)
      'tailwindcss/no-custom-classname': DS_SEVERITY,
      // break-words + break-keep 같은 정상 조합도 충돌로 보므로 끈다
      'tailwindcss/no-contradicting-classname': 'off',
      'tailwindcss/no-unnecessary-arbitrary-value': DS_SEVERITY,
      // 순서·축약은 prettier-plugin-tailwindcss 가 맡는다
      'tailwindcss/classnames-order': 'off',
      'tailwindcss/enforces-shorthand': 'off',
      'tailwindcss/no-arbitrary-value': 'off',
      'design-system/no-arbitrary-token-value': DS_SEVERITY,
      'design-system/no-raw-color': DS_SEVERITY,
      'design-system/no-inline-style-token': DS_SEVERITY,
      'design-system/no-raw-svg': DS_SEVERITY,
    },
  },
  {
    // 디자인 시스템 아이콘 · 브랜드 그래픽 · 데이터 시각화 · canvas 색 값은 예외
    files: [
      'src/shared/ui/Icon/**',
      'src/shared/assets/brand/**',
      'src/features/registration/attendance/ui/HourlyTrendChart/**',
    ],
    rules: { 'design-system/no-raw-svg': 'off' },
  },
  {
    files: ['src/shared/styles/tokens.ts'],
    rules: { 'design-system/no-raw-color': 'off' },
  },
];
