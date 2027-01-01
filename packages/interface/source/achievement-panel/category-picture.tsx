import { type Achievement, findFirstBadge } from '@volt/world';
import { createSignal, Show, type Signal } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';

export type MissingPictures = Signal<ReadonlySet<string>>;

interface CategoryPictureProps {
  readonly class?: string | undefined;
  readonly path: string;
  readonly achievements: readonly Achievement[];
  readonly missingPictures: MissingPictures;
  readonly controls: Pick<HotelControls, 'badges' | 'locateImage'>;
}

const findOldest = ([first, ...others]: readonly Achievement[]): Achievement | undefined =>
  first && others.reduce((oldest, achievement) => (oldest.id < achievement.id ? oldest : achievement), first);

export const CategoryPicture = (props: CategoryPictureProps) => {
  const [isLoaded, setIsLoaded] = createSignal(false);
  const oldest = () => findOldest(props.achievements);
  return (
    <Show
      when={props.missingPictures[0]().has(props.path)}
      fallback={
        <img
          class={props.class}
          src={props.controls.locateImage(props.path)}
          alt=""
          data-official={isLoaded() ? '' : undefined}
          onLoad={() => setIsLoaded(true)}
          onError={() => props.missingPictures[1]((missing) => new Set(missing).add(props.path))}
        />
      }
    >
      <Show when={oldest()}>
        {(achievement) => (
          <img class={props.class} src={props.controls.badges.locateBadge(findFirstBadge(achievement()))} alt="" />
        )}
      </Show>
    </Show>
  );
};
