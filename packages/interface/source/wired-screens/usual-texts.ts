import type { WiredScreen } from '@volt/world';

interface UsualTexts {
  readonly title: string;
  readonly mainButton: string;
  readonly otherButton: string;
}

export const SCREEN_TITLE = 'Player-made window';

export const USUAL_TEXTS: Readonly<Record<WiredScreen['content']['kind'], UsualTexts>> = {
  notification: { title: 'Notification', mainButton: 'OK', otherButton: '' },
  warning: { title: 'Warning', mainButton: 'Continue', otherButton: 'Cancel' },
  confirmation: { title: 'Confirmation', mainButton: 'Confirm', otherButton: 'Cancel' },
  keyboard: { title: 'Keyboard controls', mainButton: '', otherButton: '' },
  choices: { title: 'Choose an option:', mainButton: '', otherButton: '' },
};
