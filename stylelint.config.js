export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'color-named': 'never',
    'declaration-no-important': true,
    'declaration-property-value-disallowed-list': { 'border-image': ['none'] },
    'declaration-property-unit-disallowed-list': { '/^font(-size)?$|radius$/': ['px'] },
    'declaration-property-value-no-unknown': true,
    'max-nesting-depth': 2,
    'no-unknown-animations': true,
    'selector-max-id': 0,
    'selector-max-specificity': '0,4,1',
    'selector-class-pattern': '^[a-z][a-zA-Z]*$',
  },
};
