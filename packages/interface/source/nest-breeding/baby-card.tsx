import type { Baby, Room } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PetFigure } from '../pet-figure/pet-figure.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './nest-breeding.module.css';

interface BabyCardProps {
  readonly baby: Baby;
  readonly room: Room;
  readonly onClose: () => void;
}

const BABY_RULES: WindowRules = { size: [323, 'auto'], place: 'center', isKeptInside: true };
const RARITY_TITLES = [
  'breedpets.nestbreeding.success.raritycategory.0',
  'breedpets.nestbreeding.success.raritycategory.1',
  'breedpets.nestbreeding.success.raritycategory.2',
  'breedpets.nestbreeding.success.raritycategory.3',
] as const;
const COMMON = 'breedpets.nestbreeding.success.raritycategory.3';

export const BabyCard = (props: BabyCardProps) => {
  const readText = useWindowTexts();
  const pet = followSource(props.room, ({ avatars }) =>
    avatars.values().find(({ accountId, kind }) => kind === 'pet' && accountId === props.baby.petId),
  );
  return (
    <Panel title={readText('breedpets.nestbreeding.success.header')} rules={BABY_RULES} onClose={props.onClose}>
      <div class={styles['baby']}>
        <p>{readText('breedpets.nestbreeding.success.title')}</p>
        <span class={styles['glow']}>
          <ArtIcon name="baby-glow" title="" />
          <Show when={pet()}>{(shown) => <PetFigure pet={shown()} />}</Show>
        </span>
        <strong>{pet()?.name}</strong>
        <span>{readText(RARITY_TITLES[props.baby.rarity] ?? COMMON)}</span>
        <PushButton onPress={props.onClose}>{readText('breedpets.nestbreeding.success.button.ok')}</PushButton>
      </div>
    </Panel>
  );
};
