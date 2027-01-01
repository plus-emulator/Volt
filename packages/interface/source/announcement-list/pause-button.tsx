import type { Clicks } from '@volt/world';
import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './pause-button.module.css';

interface PauseButtonProps {
  readonly clicks: Clicks;
  readonly onEnd: () => void;
}

const USUAL_RULES_MILLISECONDS = 3000;

export const PauseButton = (props: PauseButtonProps) => {
  const readText = useWindowTexts();
  loadPanelArt('pause-button');
  const isPaused = followSource(props.clicks, (clicks) => clicks.isPaused);
  const canPause = followSource(props.clicks, (clicks) => clicks.canPause);
  const hasUsualRules = followSource(props.clicks, (clicks) => clicks.hasUsualRules);
  createEffect(canPause, (isAllowed) => {
    if (!isAllowed) props.onEnd();
  });
  createEffect(hasUsualRules, (isOver) => {
    if (!isOver) return undefined;
    const timer = setTimeout(() => {
      props.clicks.pauseRules(false);
      props.onEnd();
    }, USUAL_RULES_MILLISECONDS);
    return () => clearTimeout(timer);
  });
  return (
    <button class={styles['button']} type="button" onClick={() => props.clicks.pauseRules(!isPaused())}>
      {readText(isPaused() ? 'notification.resume' : 'notification.stop')}
    </button>
  );
};
