import { createMemo, For } from 'solid-js';
import type { Tailor } from '../figure-panel/tailor.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './color-dots.module.css';
import type { PlayerStyle } from './create-style.ts';

const SHOWN_COLORS = 16;

interface ColorDotsProps {
  readonly style: PlayerStyle;
  readonly tailor: Tailor;
}

export const ColorDots = (props: ColorDotsProps) => {
  const readText = useWindowTexts();
  const colors = createMemo(() =>
    props.tailor
      .listColors(props.style.activeType())
      .filter((shown) => props.tailor.canWear(shown))
      .slice(0, SHOWN_COLORS),
  );
  const chosenId = () => props.style.figure().colorIds.get(props.style.activeType())?.[0];
  return (
    <fieldset class={styles['dots']} aria-label={readText('onboarding.your.colour')}>
      <For each={colors()}>
        {({ hexCode, id }) => (
          <button
            class={styles['dot']}
            type="button"
            aria-label={hexCode}
            aria-pressed={chosenId() === id ? 'true' : 'false'}
            style={{ '--color': hexCode }}
            onClick={() => props.style.color(id)}
          />
        )}
      </For>
    </fieldset>
  );
};
