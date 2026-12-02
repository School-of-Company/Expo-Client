/**
 * 디자인 시스템 강제 규칙 (docs/design-system.md)
 *
 * - no-arbitrary-token-value: 색 · 글자 · 간격 · 모서리 · 그림자에 임의값([...]) 금지
 * - no-raw-color: 코드에 hex · rgb() · hsl() 색 직접 입력 금지
 * - no-inline-style-token: style={{}} 로 색 · 글자 · 간격 · 모서리 · 그림자 지정 금지
 * - no-raw-svg: <svg> 직접 그리기 금지 (아이콘은 Icon 컴포넌트)
 */

const SPACING_UTILS =
  /^(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy])-\[(-?\d*\.?\d+)(px|rem)?\]$/;

/** 임의값을 쓸 수 없는 유틸리티 (색 · 글자 · 모서리 · 그림자 · 선) */
const TOKEN_UTILS =
  /^(?:text|bg|border(?:-[xytrblse])?|ring(?:-offset)?|fill|stroke|outline|divide(?:-[xy])?|placeholder|from|via|to|shadow|rounded(?:-[a-z]{1,2})?|leading|tracking|font|decoration|caret|accent)-\[/;

/** 임의 CSS 속성 ([color:red] 등) */
const ARBITRARY_PROPERTY =
  /^\[(?:color|background|background-color|border-color|font-size|font-weight|line-height|letter-spacing|padding|margin|gap|border-radius|box-shadow|fill|stroke)[-a-z]*:/;

/** `#abc` · `#aabbcc` 같은 색. `(#937)` 처럼 숫자만 3~4자리인 이슈 번호는 제외한다 */
const hasHexColor = (text) =>
  [
    ...text.matchAll(
      /(?:^|[\s:;,(=])#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g,
    ),
  ].some(([, hex]) => hex.length >= 6 || /[a-fA-F]/.test(hex));

const COLOR_FUNCTION = /\b(?:rgba?|hsla?)\(/;

const STYLE_KEYS = new Set([
  'color',
  'background',
  'backgroundColor',
  'borderColor',
  'outlineColor',
  'fill',
  'stroke',
  'fontSize',
  'fontWeight',
  'fontFamily',
  'lineHeight',
  'letterSpacing',
  'padding',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'paddingInline',
  'paddingBlock',
  'margin',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'marginInline',
  'marginBlock',
  'gap',
  'rowGap',
  'columnGap',
  'borderRadius',
  'boxShadow',
]);

/** 문자열에서 클래스처럼 보이는 토큰을 꺼낸다 */
const classTokens = (text) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      const parts = token.split(/:(?![^[]*\])/);
      return parts[parts.length - 1].replace(/^!/, '').replace(/^-/, '');
    });

const checkClassString = (context, node, text) => {
  for (const utility of classTokens(text)) {
    const spacing = utility.match(SPACING_UTILS);
    if (spacing) {
      const value = Number(spacing[1]) * (spacing[2] === 'rem' ? 16 : 1);
      // 80px 넘는 레이아웃 오프셋만 4px 배수 임의값을 허용한다
      if (Math.abs(value) > 80 && value % 4 === 0) continue;
      context.report({
        node,
        messageId: 'spacing',
        data: { utility },
      });
      continue;
    }
    if (TOKEN_UTILS.test(utility) || ARBITRARY_PROPERTY.test(utility)) {
      context.report({ node, messageId: 'arbitrary', data: { utility } });
    }
  }
};

const stringNodeVisitor = (check) => ({
  Literal(node) {
    if (typeof node.value === 'string') check(node, node.value);
  },
  TemplateElement(node) {
    check(node, node.value.cooked ?? node.value.raw);
  },
});

const noArbitraryTokenValue = {
  meta: {
    type: 'problem',
    docs: { description: '디자인 시스템 토큰 대신 임의값을 쓰지 않는다' },
    messages: {
      arbitrary:
        '"{{utility}}": 색 · 글자 · 모서리 · 그림자는 디자인 시스템 토큰 클래스만 씁니다 (docs/design-system.md).',
      spacing:
        '"{{utility}}": 간격은 Spacing 토큰(0 2 4 6 8 10 12 14 16 20 24 28 32 40 48 56 64 72 80)만 씁니다.',
    },
    schema: [],
  },
  create(context) {
    return stringNodeVisitor((node, text) =>
      checkClassString(context, node, text),
    );
  },
};

const noRawColor = {
  meta: {
    type: 'problem',
    docs: { description: '색을 직접 입력하지 않는다' },
    messages: {
      color:
        '색을 직접 입력하지 않습니다. tailwind 색 토큰 클래스나 @/shared/styles/tokens 를 씁니다.',
    },
    schema: [],
  },
  create(context) {
    return stringNodeVisitor((node, text) => {
      const trimmed = text.trim();
      if (
        /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed) ||
        /\[#[0-9a-fA-F]{3,8}\]/.test(text) ||
        COLOR_FUNCTION.test(text) ||
        /(?:fill|stroke|color)=["']?#[0-9a-fA-F]/.test(text) ||
        hasHexColor(text)
      ) {
        context.report({ node, messageId: 'color' });
      }
    });
  },
};

const noInlineStyleToken = {
  meta: {
    type: 'problem',
    docs: { description: 'style 속성으로 디자인 토큰 값을 지정하지 않는다' },
    messages: {
      style:
        'style.{{key}}: 색 · 글자 · 간격 · 모서리 · 그림자는 tailwind 토큰 클래스로 지정합니다.',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.name !== 'style') return;
        const expression = node.value?.expression;
        if (expression?.type !== 'ObjectExpression') return;
        for (const property of expression.properties) {
          if (property.type !== 'Property') continue;
          const key = property.key.name ?? property.key.value;
          if (!STYLE_KEYS.has(key)) continue;
          const value = property.value;
          const isLiteral =
            value.type === 'Literal' ||
            (value.type === 'TemplateLiteral' &&
              value.expressions.length === 0);
          if (isLiteral) {
            context.report({
              node: property,
              messageId: 'style',
              data: { key },
            });
          }
        }
      },
    };
  },
};

const noRawSvg = {
  meta: {
    type: 'problem',
    docs: { description: '<svg> 를 직접 그리지 않는다' },
    messages: {
      svg: '아이콘은 @/shared/ui 의 <Icon name="..." /> 만 씁니다. 디자인 시스템에 없는 그래픽은 허용 목록(eslint.config.mjs)에 넣습니다.',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type === 'JSXIdentifier' && node.name.name === 'svg') {
          context.report({ node, messageId: 'svg' });
        }
      },
    };
  },
};

export default {
  meta: { name: 'design-system' },
  rules: {
    'no-arbitrary-token-value': noArbitraryTokenValue,
    'no-raw-color': noRawColor,
    'no-inline-style-token': noInlineStyleToken,
    'no-raw-svg': noRawSvg,
  },
};
