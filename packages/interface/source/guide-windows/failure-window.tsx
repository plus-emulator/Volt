import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './guide-windows.module.css';
import { LargeChoice } from './large-choice.tsx';

const CAUSES = {
  rejected: {
    heading: 'guide.help.request.rejected.heading',
    message: 'guide.help.request.rejected.message',
    close: 'guide.help.request.rejected.button',
  },
  noTourGuides: {
    heading: 'guide.help.request.no_tour_guides.heading',
    message: 'guide.help.request.no_tour_guides.message',
    close: 'guide.help.request.rejected.button',
  },
  error: {
    heading: 'guide.help.request.error.heading',
    message: 'guide.help.request.error.message',
    close: 'guide.help.request.error.button',
  },
} as const satisfies Readonly<Record<string, Readonly<Record<'heading' | 'message' | 'close', WindowTextKey>>>>;

interface FailureWindowProps {
  readonly cause: keyof typeof CAUSES;
  readonly onClose: () => void;
}

export const FailureWindow = (props: FailureWindowProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['failure']} role="alert">
      <h3 class={styles['heading']}>{readText(CAUSES[props.cause].heading)}</h3>
      <p>{readText(CAUSES[props.cause].message)}</p>
      <LargeChoice onPress={props.onClose}>{readText(CAUSES[props.cause].close)}</LargeChoice>
    </div>
  );
};
