import { type Element as SolidElement, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelToolbarProps } from './hotel-toolbar.tsx';

interface AllowedCameraProps extends Pick<HotelToolbarProps, 'controls' | 'visit'> {
  readonly children: SolidElement;
}

export const AllowedCamera = (props: AllowedCameraProps) => {
  const canUseCamera = followSource(props.controls.player, (player) => player.canUseCamera);
  return <Show when={props.visit.phase === 'inside' && canUseCamera()}>{props.children}</Show>;
};
