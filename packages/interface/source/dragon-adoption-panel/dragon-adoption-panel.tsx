import { DRAGON_COLORS, type DragonColor } from '@volt/world';
import { createSignal, For, onSettled, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import type { DragonAdoptionControls } from '../dragon-adoption-controls.ts';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { readPlainText } from '../read-plain-text.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './dragon-adoption-panel.module.css';
import { DragonChoice } from './dragon-choice.tsx';

interface DragonAdoptionPanelProps {
  readonly controls: DragonAdoptionControls;
  readonly onClose: () => void;
}

const ADOPTION_RULES: WindowRules = { size: [788, 626], place: 'center', margins: [33, 0, 0] };

export const DragonAdoptionPanel = (props: DragonAdoptionPanelProps) => {
  const { adoption, commands } = props.controls;
  const readText = useWindowTexts();
  const [askedColor, setAskedColor] = createSignal<DragonColor>();
  const status = followSource(adoption, (source) => source.status);
  const canAdopt = () => status() === 'open' || status() === 'failed';
  loadPanelArt('dragon-adoption');
  onSettled(commands.check);
  return (
    <Panel title={readText('cursed_dragon_adoption.title')} frame="plum" rules={ADOPTION_RULES} onClose={props.onClose}>
      <div class={styles['adoption']}>
        <header class={styles['introduction']}>
          <small>{readText('cursed_dragon_adoption.eyebrow')}</small>
          <h3>{readText('cursed_dragon_adoption.intro.title')}</h3>
          <p>{readPlainText(readText('cursed_dragon_adoption.intro.body'))}</p>
        </header>
        <strong class={styles['hint']}>{readText('cursed_dragon_adoption.choose')}</strong>
        <div class={styles['choices']}>
          <For each={DRAGON_COLORS}>
            {(color) => (
              <DragonChoice
                color={color}
                isAdopted={status() === 'adopted'}
                canAdopt={canAdopt()}
                onAdopt={() => setAskedColor(color)}
              />
            )}
          </For>
        </div>
      </div>
      <Show when={askedColor()}>
        {(color) => (
          <ConfirmationCard
            question={readText('cursed_dragon_adoption.confirm.title')}
            consequence={readPlainText(
              readText('cursed_dragon_adoption.confirm.desc', {
                colour: readText(`cursed_dragon_adoption.${color()}.name`),
              }),
            )}
            confirmTitle={readText('generic.ok')}
            onConfirm={() => commands.adopt(color())}
            onClose={() => setAskedColor(undefined)}
          />
        )}
      </Show>
    </Panel>
  );
};
