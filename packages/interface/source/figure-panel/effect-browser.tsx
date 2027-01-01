import type { OwnedEffect } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { EffectControls } from '../effect-controls.ts';
import { followSource } from '../follow-source.ts';
import { NO_EFFECT } from '../follow-worn-effect.ts';
import type { LinkControls } from '../link-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { nameEffect } from '../name-effect.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { EffectChoice } from './create-effect-choice.ts';
import styles from './effect-browser.module.css';
import { EffectCell } from './effect-cell.tsx';
import { EffectDetails } from './effect-details.tsx';
import editorStyles from './figure-editor.module.css';

const CELL_SIZE = 50;
const EFFECT_SHOP_LINK = 'catalog/open/temp_effects';

interface EffectBrowserProps {
  readonly controls: EffectControls;
  readonly choice: EffectChoice;
  readonly links: LinkControls | undefined;
}

interface EffectGridProps extends Pick<EffectBrowserProps, 'controls' | 'choice'> {
  readonly titles: ReadonlyMap<string, string>;
}

interface ShownEffect {
  readonly owned?: OwnedEffect;
}

const EffectGrid = (props: EffectGridProps) => {
  const owned = followSource(props.controls.effects, (source) => source.ownedById);
  const entries = createMemo<readonly ShownEffect[]>(() => [
    {},
    ...[...owned().values()].map((effect) => ({ owned: effect })),
  ]);
  const readId = (entry: ShownEffect): number => entry.owned?.id ?? NO_EFFECT;
  return (
    <div class={styles['cells']}>
      <VirtualGrid entries={entries()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
        {(entry) => (
          <EffectCell
            effect={entry().owned}
            title={entry().owned ? nameEffect(props.titles, readId(entry())) : 'None'}
            locateIcon={props.controls.locateIcon}
            isChosen={props.choice.chosenId() === readId(entry())}
            onChoose={() => props.choice.choose(readId(entry()))}
          />
        )}
      </VirtualGrid>
    </div>
  );
};

export const EffectBrowser = (props: EffectBrowserProps) => {
  const readText = useWindowTexts();
  const owned = followSource(props.controls.effects, (source) => source.ownedById);
  const chosen = () => owned().get(props.choice.chosenId());
  const titles = createMemo(() => props.controls.loadTitles());
  return (
    <>
      <div class={[editorStyles['closet'], styles['effects']]}>
        <header class={styles['heading']}>
          <span class={styles['wand']}>
            <ArtIcon name="effects-wand" title="" />
          </span>
          <h3 class={styles['title']}>{readText('inventory.effects')}</h3>
        </header>
        <Show
          when={owned().size > 0}
          fallback={
            <div class={styles['empty']}>
              <strong class={styles['title']}>{readText('avatar.editor.content.title')}</strong>
              <p class={styles['notice']}>{readText('avatar.editor.content.notification')}</p>
            </div>
          }
        >
          <EffectGrid controls={props.controls} choice={props.choice} titles={titles()} />
        </Show>
        <Show when={chosen()}>
          {(effect) => (
            <Show when={effect().endsAt === undefined && !effect().isPermanent}>
              <p class={styles['hint']}>{readText('avatareditor.save.to.activate')}</p>
            </Show>
          )}
        </Show>
      </div>
      <Show when={props.links}>
        {(links) => (
          <div class={styles['shop']}>
            <LookButton look="thick" isMainAction onPress={() => links().follow(EFFECT_SHOP_LINK)}>
              {readText('avatareditor.effects.shop')}
            </LookButton>
          </div>
        )}
      </Show>
      <Show when={chosen()}>
        {(effect) => <EffectDetails effect={effect()} title={nameEffect(titles(), effect().id)} />}
      </Show>
    </>
  );
};
