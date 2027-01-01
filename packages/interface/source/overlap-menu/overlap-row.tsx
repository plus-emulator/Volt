import type { Avatar, HolderReference, Room } from '@volt/world';
import { createMemo, Loading, Show, useContext } from 'solid-js';
import { AvatarName } from '../avatar-name/avatar-name.tsx';
import type { BuildingControls } from '../building-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { PainterProvider } from '../painters.ts';
import styles from './overlap-menu.module.css';

export interface OverlapRowSources {
  readonly building: BuildingControls;
  readonly room: Room;
}

interface OverlapRowProps extends OverlapRowSources {
  readonly holder: HolderReference | undefined;
  readonly onPoint: (holder: HolderReference) => void;
  readonly onChoose: (holder: HolderReference) => void;
}

const AvatarFace = (props: { readonly avatar: Avatar }) => {
  const { loadCompanionHead, loadFigureImage } = useContext(PainterProvider);
  return (
    <Show when={!props.avatar.isBlocked}>
      <Loading>
        <FigureImage
          avatar={props.avatar}
          loadFigureImage={props.avatar.kind === 'player' ? loadCompanionHead : loadFigureImage}
        />
      </Loading>
    </Show>
  );
};

const FurnitureLabel = (props: OverlapRowSources & { readonly holder: HolderReference }) => {
  const describer = createMemo(() => props.building.loadDescriber());
  const furniture = followSource(props.room, (room) => {
    const { id, kind } = props.holder;
    return kind === 'avatar' ? undefined : room.findFurniture({ id, kind });
  });
  const description = createMemo(() => {
    const { kind } = props.holder;
    const shown = furniture();
    return shown && kind !== 'avatar' ? describer()({ kind, typeId: shown.typeId, state: shown.state }) : undefined;
  });
  return (
    <Loading>
      <Show when={description()}>
        {(shown) => (
          <>
            <span class={styles['icon']}>
              <img src={shown().iconUrl} alt="" decoding="async" />
            </span>
            <b>{shown().title}</b>
          </>
        )}
      </Show>
    </Loading>
  );
};

export const OverlapRow = (props: OverlapRowProps) => {
  const avatar = followSource(props.room, ({ avatars }) =>
    props.holder?.kind === 'avatar' ? avatars.get(props.holder.id) : undefined,
  );
  return (
    <Show when={props.holder}>
      {(holder) => (
        <button
          class={styles['row']}
          type="button"
          onPointerEnter={() => props.onPoint(holder())}
          onClick={() => props.onChoose(holder())}
        >
          <Show when={avatar()} fallback={<FurnitureLabel {...props} holder={holder()} />}>
            {(shown) => (
              <>
                <span class={styles['icon']}>
                  <AvatarFace avatar={shown()} />
                </span>
                <AvatarName avatar={shown()} />
              </>
            )}
          </Show>
        </button>
      )}
    </Show>
  );
};
