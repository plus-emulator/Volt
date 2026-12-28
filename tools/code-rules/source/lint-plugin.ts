import { definePlugin } from '@oxlint/plugins';
import { booleanNamePrefix } from './boolean-name-prefix.ts';
import { noDestructuredProps } from './no-destructured-props.ts';
import { noVagueNames } from './no-vague-names.ts';

export default definePlugin({
  meta: { name: 'code-rules' },
  rules: {
    'boolean-name-prefix': booleanNamePrefix,
    'no-destructured-props': noDestructuredProps,
    'no-vague-names': noVagueNames,
  },
});
