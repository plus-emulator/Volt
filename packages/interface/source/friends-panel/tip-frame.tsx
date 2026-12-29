import { createSignal, type Element as SolidElement } from 'solid-js';
import styles from './friends-panel.module.css';

const readTip = (target: Element): string => target.closest('[title]')?.getAttribute('title') ?? '';

export const TipFrame = (props: { readonly children: SolidElement }) => {
  const [tip, setTip] = createSignal('');
  return (
    <div
      class={styles['friends']}
      onPointerOver={({ target }) => setTip(readTip(target))}
      onPointerLeave={() => setTip('')}
    >
      {props.children}
      <p class={styles['tip']} aria-hidden="true">
        {tip()}
      </p>
    </div>
  );
};
