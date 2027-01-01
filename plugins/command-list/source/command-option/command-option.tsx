import type { CommandView } from '../generated/messages.ts';
import styles from './command-option.module.css';

interface CommandOptionProps {
  readonly id: string;
  readonly command: CommandView;
  readonly isActive: boolean;
  readonly onHighlight: () => void;
  readonly onPick: () => void;
}

const writeUsage = (usage: string): string => usage.replaceAll(/%([^%\s]+)%/g, '<$1>').trim();

export const CommandOption = (props: CommandOptionProps) => (
  <button
    id={props.id}
    class={styles['option']}
    type="button"
    tabindex="-1"
    role="option"
    aria-selected={props.isActive ? 'true' : 'false'}
    onMouseMove={() => props.onHighlight()}
    onClick={() => props.onPick()}
  >
    <span class={styles['line']}>
      <strong>:{props.command.name}</strong>
      <span class={styles['usage']}>{writeUsage(props.command.usage)}</span>
    </span>
    <span class={styles['description']}>{props.command.description}</span>
  </button>
);
