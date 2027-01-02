import type { Purse } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { isMysteryColor, MysteryThing } from '../mystery-thing/mystery-thing.tsx';
import styles from './mystery-keys.module.css';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface MysteryKeysProps {
  readonly purse: Purse;
}

interface HeldThingProps {
  readonly thing: 'box' | 'key';
  readonly color: string;
  readonly isSmall: boolean;
}

const HeldThing = (props: HeldThingProps) => {
  const readText = useWindowTexts();
  const title = () => {
    const color = props.color.toLowerCase();
    return isMysteryColor(color) ? readText(`mysterybox.tracker.${props.thing}.${color}`) : undefined;
  };
  return (
    <span class={props.isSmall ? styles['small'] : styles['slot']} title={title()}>
      <MysteryThing thing={props.thing} color={props.color} isSmall={props.isSmall} />
    </span>
  );
};

export const MysteryKeys = (props: MysteryKeysProps) => {
  loadPanelArt('mystery-keys');
  const readText = useWindowTexts();
  const keys = followSource(props.purse, ({ mysteryKeys }) => mysteryKeys);
  const [isFolded, setIsFolded] = createSignal(false);
  return (
    <section
      class={styles['tracker']}
      data-part="side-card"
      data-folded={isFolded() ? '' : undefined}
      aria-label={readText('mysterybox.tracker.title')}
    >
      <h3 class={styles['title']} data-part="heading">
        {readText('mysterybox.tracker.title')}
      </h3>
      <button
        class={styles['fold']}
        data-part="fold-button"
        type="button"
        title={isFolded() ? 'Show' : 'Hide'}
        aria-label={isFolded() ? 'Show the mystery box challenge' : 'Hide the mystery box challenge'}
        aria-expanded={isFolded() ? 'false' : 'true'}
        onClick={() => setIsFolded((wasFolded) => !wasFolded)}
      />
      <Show
        when={!isFolded()}
        fallback={
          <span class={styles['held']}>
            <HeldThing thing="box" color={keys().boxColor} isSmall />
            <HeldThing thing="key" color={keys().keyColor} isSmall />
          </span>
        }
      >
        <p class={styles['description']}>{readText('mysterybox.tracker.description')}</p>
        <span class={styles['slots']}>
          <HeldThing thing="box" color={keys().boxColor} isSmall={false} />
          <HeldThing thing="key" color={keys().keyColor} isSmall={false} />
        </span>
      </Show>
    </section>
  );
};
