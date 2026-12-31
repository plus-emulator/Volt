import { type GroupLook, readColorVariant } from '@volt/world';
import { createMemo, useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider, type TintedFurniture } from '../painters.ts';

interface TintedIconProps {
  readonly furniture: TintedFurniture;
  readonly iconUrl: string;
}

const COLOR_FIELDS: readonly (keyof GroupLook)[] = ['firstColor', 'secondColor'];

const isSameTint = (first: TintedFurniture, second: TintedFurniture): boolean =>
  first.typeId === second.typeId &&
  first.kind === second.kind &&
  first.state === second.state &&
  COLOR_FIELDS.every((field) => first.groupLook?.[field] === second.groupLook?.[field]);

export const hasOwnColors = ({ groupLook, state }: TintedFurniture): boolean =>
  groupLook !== undefined || readColorVariant(state).size > 0;

export const TintedIcon = (props: TintedIconProps) => {
  const { loadTintedIcon } = useContext(PainterProvider);
  const furniture = createMemo(() => props.furniture, { equals: isSameTint });
  return (
    <LoadedImage
      source={furniture()}
      load={loadTintedIcon}
      fallback={<img src={props.iconUrl} alt="" decoding="async" />}
    />
  );
};
