import { PaintedImage, type PluginApi, type Reward, type RewardDescriber, RewardImage } from '@volt/plugin-api';
import { createMemo, Loading, Match, Switch } from 'solid-js';
import styles from './reward-picture.module.css';

interface RewardPictureProps {
  readonly reward: Reward;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
  readonly isSmall: boolean;
}

interface RewardFurnitureProps extends Pick<RewardPictureProps, 'hotel'> {
  readonly furniture: Extract<Reward, { readonly kind: 'floor' | 'wall' }>;
}

const FRONT_ROTATION = 2;

const RewardFurniture = (props: RewardFurnitureProps) => {
  const image = createMemo(async () => {
    const { kind, typeId } = props.furniture;
    const painter = await props.hotel.loadFurniturePainter({ kind, typeId, state: '' });
    const rotation = painter?.rotations.find((known) => known === FRONT_ROTATION) ?? painter?.rotations[0];
    return rotation === undefined ? undefined : painter?.paint(rotation, '');
  });
  return (
    <span class={styles['furniture']}>
      <Loading>
        <PaintedImage image={image()} />
      </Loading>
    </span>
  );
};

export const RewardPicture = (props: RewardPictureProps) => {
  const furniture = () => (props.reward.kind === 'floor' || props.reward.kind === 'wall' ? props.reward : undefined);
  const currency = () =>
    props.reward.kind === 'currency' ? props.hotel.describeCurrency(props.reward.pointsType) : undefined;
  return (
    <Switch fallback={<RewardImage reward={props.reward} describe={props.describe} isSmall />}>
      <Match when={furniture()}>{(shown) => <RewardFurniture furniture={shown()} hotel={props.hotel} />}</Match>
      <Match when={currency()}>
        {(shown) => (
          <img
            class={styles['coin']}
            src={shown().imageUrl}
            alt=""
            data-small={props.isSmall ? '' : undefined}
            style={{ '--coin': `var(--icon-reward-${shown().name})` }}
          />
        )}
      </Match>
    </Switch>
  );
};
