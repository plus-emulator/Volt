import type { HoldingOwner, PlayerHoldings } from '@volt/world';
import { Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './player-holdings-window.module.css';
import parts from './wired-parts.module.css';

interface HoldingOwnerFactsProps {
  readonly owner: HoldingOwner;
  readonly holdings: PlayerHoldings | undefined;
  readonly onOpenProfile: (accountId: number) => void;
}

const PLAYER_TYPE = 1;
const HOLDERS = [
  { holderType: PLAYER_TYPE, name: 'user', kind: 'player' },
  { holderType: 2, name: 'pet', kind: 'pet' },
  { holderType: 4, name: 'bot', kind: 'bot' },
] as const;

export const HoldingOwnerFacts = (props: HoldingOwnerFactsProps) => {
  const text = useWiredTexts();
  const holder = () => HOLDERS.find(({ holderType }) => holderType === props.owner.holderType) ?? HOLDERS[0];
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
