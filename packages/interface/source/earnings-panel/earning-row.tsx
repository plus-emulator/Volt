import type { EarnedAmounts, EarnedKind, EarningSource } from '@volt/world';
import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './earning-row.module.css';

interface EarningRowProps {
  readonly source: EarningSource;
  readonly title: string;
  readonly kinds: readonly EarnedKind[];
  readonly amounts: EarnedAmounts | undefined;
  readonly onClaim: () => void;
}

const EARNED_KINDS: readonly EarnedKind[] = ['duckets', 'credits', 'products'];
const KIND_ICONS: Readonly<Record<EarnedKind, string>> = {
  duckets: 'reward-duckets',
  credits: 'reward-credits',
  products: 'earned-products',
};

export const EarningRow = (props: EarningRowProps) => {
  const readText = useWindowTexts();
  const countEarned = (kind: EarnedKind): number => props.amounts?.[kind] ?? 0;
  const shownKinds = () => EARNED_KINDS.filter((kind) => props.kinds.includes(kind) || countEarned(kind) > 0);
  return (
    <article class={styles['row']}>
      <strong class={styles['source']}>
        <span class={styles['picture']}>
          <ArtIcon name={`earning-${props.source}`} title="" />
        </span>
        {props.title}
      </strong>
      <span class={styles['amounts']}>
        <For each={shownKinds()}>
          {(kind) => (
            <b>
              <ArtIcon name={KIND_ICONS[kind]} title="" />
              {String(countEarned(kind))}
            </b>
          )}
        </For>
      </span>
      <PushButton
        label={`${readText('earnings.claim.button')}: ${props.title}`}
        isDisabled={props.amounts === undefined}
        onPress={() => props.onClaim()}
      >
        {readText('earnings.claim.button')}
      </PushButton>
    </article>
  );
};
