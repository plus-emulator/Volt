export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'declaration-no-important': true,
    'max-nesting-depth': 2,
    'selector-max-id': 0,
    'selector-class-pattern': '^[a-z][a-zA-Z]*$',
  },
};
