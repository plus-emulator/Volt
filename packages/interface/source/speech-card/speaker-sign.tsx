import type { Avatar, HolderReference } from '@volt/world';
import { createMemo, Loading, Show, useContext } from 'solid-js';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import type { HotelControls } from '../hotel-controls.ts';
import styles from './speech-card.module.css';

interface SpeakerSignProps {
  readonly speaker: HolderReference;
  readonly controls: Pick<HotelControls, 'building' | 'room'>;
}

const AvatarSign = (props: { readonly avatar: Avatar }) => {
  const { loadPortrait } = useContext(PainterProvider);
  const portrait = createMemo(() => loadPortrait(props.avatar));
  return (
    <>
      <span class={styles['face']}>
        <PaintedImage image={portrait()?.face} />
      </span>
      <strong class={styles['name']}>{props.avatar.name}</strong>
    </>
  );
};

const FurnitureSign = (props: SpeakerSignProps) => {
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const description = () => {
    const { id, kind } = props.speaker;
    const furniture = kind === 'avatar' ? undefined : props.controls.room.findFurniture({ id, kind });
    return furniture && kind !== 'avatar' ? describer()({ ...furniture, kind }) : undefined;
  };
  return (
    <Show when={description()}>
      {(shown) => (
        <>
          <span class={styles['face']}>
            <img src={shown().iconUrl} alt="" />
          </span>
          <strong class={styles['name']}>{shown().title}</strong>
        </>
      )}
    </Show>
  );
};

export const SpeakerSign = (props: SpeakerSignProps) => {
  const avatar = createMemo(() => {
    const { id, kind } = props.speaker;
    return kind === 'avatar' ? props.controls.room.avatars.get(id) : undefined;
  });
  return (
    <Loading>
      <Show when={avatar()} fallback={<FurnitureSign {...props} />}>
        {(shown) => <AvatarSign avatar={shown()} />}
      </Show>
    </Loading>
  );
};
