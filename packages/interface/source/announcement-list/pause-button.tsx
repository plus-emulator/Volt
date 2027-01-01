import { createEffect } from 'solid-js';
import type { WiredRoomControls } from '../wired-room-controls.ts';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './pause-button.module.css';

interface PauseButtonProps {
  readonly controls: WiredRoomControls;
  readonly onEnd: () => void;
}

const USUAL_RULES_MILLISECONDS = 3000;

export const PauseButton = (props: PauseButtonProps) => {
  const readText = useWindowTexts();
  loadPanelArt('pause-button');
  const { clicks: commands } = props.controls;
  const { clicks } = props.controls.snapshot;
  const isPaused = followSource(clicks, (source) => source.isPaused);
  const isPauseOffered = followSource(clicks, (source) => source.isPauseOffered);
  const hasUsualRules = followSource(clicks, (source) => source.hasUsualRules);
  createEffect(isPauseOffered, (isOffered) => {
    if (!isOffered) props.onEnd();
  });
  createEffect(hasUsualRules, (isOver) => {
    if (!isOver) return undefined;
    const timer = setTimeout(commands.endPause, USUAL_RULES_MILLISECONDS);
    return () => clearTimeout(timer);
  });
  return (
    <button class={styles['button']} type="button" onClick={() => commands.pauseRules(!isPaused())}>
      {readText(isPaused() ? 'notification.resume' : 'notification.stop')}
    </button>
  );
};
