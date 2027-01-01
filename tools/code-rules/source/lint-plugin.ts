import { definePlugin } from '@oxlint/plugins';
import { booleanNamePrefix } from './boolean-name-prefix.ts';
import { lazyPanelBoundary } from './lazy-panel-boundary.ts';
import { noConstantStyle } from './no-constant-style.ts';
import { noDestructuredProps } from './no-destructured-props.ts';
import { noElementSpread } from './no-element-spread.ts';
import { noHtmlInjection } from './no-html-injection.ts';
import { noVagueNames } from './no-vague-names.ts';

export default definePlugin({
  meta: { name: 'code-rules' },
  rules: {
    'boolean-name-prefix': booleanNamePrefix,
    'lazy-panel-boundary': lazyPanelBoundary,
    'no-constant-style': noConstantStyle,
    'no-destructured-props': noDestructuredProps,
    'no-element-spread': noElementSpread,
    'no-html-injection': noHtmlInjection,
    'no-vague-names': noVagueNames,
  },
});
