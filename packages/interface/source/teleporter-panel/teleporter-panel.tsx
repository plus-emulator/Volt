import { createEffect, createMemo, createSignal, Loading } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createTeleporterFinder } from './create-teleporter-finder.ts';
import styles from './teleporter-panel.module.css';

const PAIR_RULES: WindowRules = { size: [320, 'auto'], place: 'center', isKeptInside: true };
const NO_PARTNER = 0;
const QUESTION = 'Choose another teleport in this room.';
const NO_CHOICE = 'No other eligible teleports in this room.';

const followPartners = (props: FurniturePanelProps<'building' | 'player' | 'room'>) => {
  const { building, player, room } = props.controls;
  const classifier = createMemo(() => building.loadClassifier());
  const describer = createMemo(() => building.loadDescriber());
  const furniture = followSource(room, ({ floorFurniture }) => [...floorFurniture.values()]);
  const isOwnTeleporter = createTeleporterFinder(player);
  return () =>
    furniture()
      .filter((item) => item.id !== props.furnitureId && isOwnTeleporter(classifier(), { ...item, kind: 'floor' }))
      .map(({ id, position, state, typeId }) => ({
        value: id,
        title: `${describer()({ kind: 'floor', typeId, state }).title} (${position.x}, ${position.y}) #${id}`,
      }));
};

export const TeleporterPanel = (
  props: FurniturePanelProps<'building' | 'contents' | 'player' | 'room' | 'selection'>,
) => {
  const readText = useWindowTexts();
  const partners = followPartners(props);
  const [partnerId, setPartnerId] = createSignal(NO_PARTNER);
  const isListed = (id: number): boolean => partners().some(({ value }) => value === id);
  const pair = (): void => {
    props.controls.contents.settings.pairTeleporters(props.furnitureId, partnerId());
    props.onClose();
  };
  createEffect(
    () => props.controls.selection.furniture()?.id ?? NO_PARTNER,
    (selectedId) => {
      if (selectedId !== props.furnitureId) setPartnerId((chosenId) => selectedId || chosenId);
    },
  );
  return (
    <Panel title={readText('teleport.relink')} rules={PAIR_RULES} onClose={props.onClose}>
      <Loading>
        <div class={styles['pair']}>
          <SelectField
            look="boxed"
            title={partners().length === 0 ? NO_CHOICE : QUESTION}
            placeholder="Select teleport"
            options={partners()}
            value={partnerId()}
            isDisabled={partners().length === 0}
            onChange={setPartnerId}
          />
          <div class={styles['buttons']}>
            <PushButton onPress={props.onClose}>{readText('generic.cancel')}</PushButton>
            <PushButton isMainAction isDisabled={!isListed(partnerId())} onPress={pair}>
              {readText('teleport.relink')}
            </PushButton>
          </div>
        </div>
      </Loading>
    </Panel>
  );
};
