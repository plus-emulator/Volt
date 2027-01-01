import { LookButton, type PluginApi } from '@volt/plugin-api';
import { createSignal, type Element as SolidElement } from 'solid-js';
import { FieldHint } from '../field-hint/field-hint.tsx';
import styles from './copy-line.module.css';

interface CopyLineProps {
  readonly title: string;
  readonly value: string;
  readonly hint: string;
  readonly children?: SolidElement;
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
    <div class={styles['field']}>
      <strong>{props.title}</strong>
      <div class={styles['line']}>
        <code class={styles['value']}>{props.value}</code>
        <LookButton look="plain" onPress={() => void copy()}>
          {props.hotel.text(isCopied() ? 'setup.copied' : 'setup.copy')}
        </LookButton>
      </div>
      {props.children}
      <FieldHint>{props.hint}</FieldHint>
    </div>
  );
};
