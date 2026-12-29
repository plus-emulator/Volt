import { type PluginApi, PushButton } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import styles from './copy-line.module.css';

interface CopyLineProps {
  readonly title: string;
  readonly value: string;
  readonly hint: string;
  readonly hotel: PluginApi;
}

export const CopyLine = (props: CopyLineProps) => {
  const [isCopied, setIsCopied] = createSignal(false);
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(props.value);
      setIsCopied(true);
    } catch {
      setIsCopied(false);
    }
  };
  return (
    <div>
      <strong>{props.title}</strong>
      <div class={styles['line']}>
        <code class={styles['value']}>{props.value}</code>
        <PushButton onPress={() => void copy()}>
          {props.hotel.text(isCopied() ? 'setup.copied' : 'setup.copy')}
        </PushButton>
      </div>
      <small class={styles['hint']}>{props.hint}</small>
    </div>
  );
};
