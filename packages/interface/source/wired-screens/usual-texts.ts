export const TITLE_KEYS = {
  notification: 'wired.ui.default.title.0',
  warning: 'wired.ui.default.title.1',
  confirmation: 'wired.ui.default.title.2',
  keyboard: 'wired.ui.default.title.3',
  choices: 'wired.ui.cutscene.default_title',
} as const;

export const BUTTON_KEYS = {
  notification: { main: 'wired.ui.default.primary.0', other: 'wired.ui.default.secondary.0' },
  warning: { main: 'wired.ui.default.primary.1', other: 'wired.ui.default.secondary.1' },
  confirmation: { main: 'wired.ui.default.primary.2', other: 'wired.ui.default.secondary.2' },
} as const;
