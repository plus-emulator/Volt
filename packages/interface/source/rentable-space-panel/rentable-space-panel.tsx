import { findFurniturePermissions, type RentableSpaceContent, type SpaceRefusal } from '@volt/world';
import { createMemo, Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { followRental } from '../rental/follow-rental.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './rentable-space-panel.module.css';

interface RentableSpacePanelProps {
  readonly space: RentableSpaceContent;
  readonly controls: Pick<HotelControls, 'contents' | 'locateImage' | 'player' | 'purse' | 'rentals' | 'room'>;
}

const SPACE_RULES: WindowRules = { size: [256, 224], place: 'center' };

const REASONS = {
  alreadyRented: 'already_rented',
  notRented: 'not_rented',
  notRentedByPlayer: 'not_rented_by_you',
  onlyOneSpace: 'can_rent_only_one_space',
  credits: 'not_enough_credits',
  points: 'not_enough_duckets',
  notAllowed: 'no_permission',
  club: 'no_habboclub',
  disabled: 'disabled',
  rejected: 'generic',
} as const satisfies Record<SpaceRefusal, string>;

const useRefusal = () => {
  const readText = useWindowTexts();
  return (refusal: SpaceRefusal): string => readText(`rentablespace.widget.error_reason_${REASONS[refusal]}`);
};

const FreeSpace = (props: RentableSpacePanelProps) => {
  const readText = useWindowTexts();
  const describe = useRefusal();
  const shortage = followSource(props.controls.purse, (purse) => purse.findShortage(props.space.price));
  const refusal = () => props.space.refusal ?? shortage();
  return (
    <>
      <p class={styles['instructions']}>{readText('rentablespace.widget.instructions')}</p>
      <PushButton
        isMainAction
        isDisabled={refusal() !== undefined}
        onPress={() => props.controls.rentals.commands.rentSpace(props.space.furnitureId)}
      >
        <span class={styles['rent']}>
          <PriceTag price={props.space.price} locateImage={props.controls.locateImage} />
          {readText('rentablespace.widget.rent')}
        </span>
      </PushButton>
      <Show when={refusal()}>{(reason) => <strong class={styles['refusal']}>{describe(reason())}</strong>}</Show>
      <Show when={refusal() === 'club'}>
        <span class={styles['club']}>
          <ArtIcon name="club" title="" />
        </span>
      </Show>
    </>
  );
};

const RentedSpace = (props: RentableSpacePanelProps) => {
  const readText = useWindowTexts();
  const { player, room } = props.controls;
  const time = followRental(() => ({ seconds: 0, endsAt: props.space.endsAt }));
  const canEndRent = createMemo(() => {
    const furniture = room.floorFurniture.get(props.space.furnitureId);
    return furniture !== undefined && findFurniturePermissions(room, player, furniture).canCollect;
  });
  return (
    <>
      <dl class={styles['terms']}>
        <dt>{readText('rentablespace.widget.rented_to_label')}</dt>
        <dd>{props.space.renterName}</dd>
        <dt>{readText('rentablespace.widget.expires_label')}</dt>
        <dd>{time()}</dd>
      </dl>
      <Show when={canEndRent()}>
        <PushButton onPress={() => props.controls.rentals.commands.endSpaceRent(props.space.furnitureId)}>
          {readText('rentablespace.widget.cancel_rent')}
        </PushButton>
      </Show>
    </>
  );
};

export const RentableSpacePanel = (props: RentableSpacePanelProps) => {
  const readText = useWindowTexts();
  const describe = useRefusal();
  const { close } = props.controls.contents;
  return (
    <Panel title={readText('rentablespace.widget.title')} rules={SPACE_RULES} onClose={close}>
      <div class={styles['space']}>
        <Switch fallback={<FreeSpace {...props} />}>
          <Match when={props.space.failure}>
            {(failure) => (
              <>
                <p class={styles['instructions']}>{describe(failure())}</p>
                <PushButton onPress={close}>{readText('rentablespace.widget.close')}</PushButton>
              </>
            )}
          </Match>
          <Match when={props.space.renterName !== undefined}>
            <RentedSpace {...props} />
          </Match>
        </Switch>
      </div>
    </Panel>
  );
};
