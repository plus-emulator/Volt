import type { HoldingOwner, PlayerHoldings } from '@volt/world';
import { Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { HOLDER_TYPES, PLAYER_TYPE } from './holder-types.ts';
import styles from './player-holdings-window.module.css';
import parts from './wired-parts.module.css';

interface HoldingOwnerFactsProps {
  readonly owner: HoldingOwner;
  readonly holdings: PlayerHoldings | undefined;
  readonly onOpenProfile: (accountId: number) => void;
}

export const HoldingOwnerFacts = (props: HoldingOwnerFactsProps) => {
  const text = useWiredTexts();
  const holder = () => HOLDER_TYPES.find(({ type }) => type === props.owner.holderType) ?? HOLDER_TYPES[0];
  return (
    <section>
      <h4 class={parts['heading']}>{text('wiredmenu.variable_management_detail.holder_info')}</h4>
      <div class={styles['holder']}>
        <button
          class={[parts['slot'], styles['figure']]}
          type="button"
          aria-label={props.holdings?.name}
          disabled={props.owner.holderType !== PLAYER_TYPE}
          onClick={() => props.onOpenProfile(props.owner.accountId)}
        >
          <Show when={props.holdings}>
            {(kept) => <FigureImage avatar={{ figure: kept().figure, kind: holder().kind }} />}
          </Show>
        </button>
        <p class={styles['facts']}>
          {text(`wiredmenu.variable_management_detail.info.${holder().name}`, {
            name: props.holdings?.name ?? '',
            id: props.owner.accountId,
            owner_name: '',
            owner_id: '',
          }).replaceAll('<br>', '\n')}
        </p>
      </div>
    </section>
  );
};
