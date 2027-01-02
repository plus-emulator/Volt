import { Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LimitedReleaseCard } from './limited-release-card.tsx';

interface OpenLimitedReleaseProps {
  readonly controls: Pick<HotelControls, 'hotelNews' | 'links' | 'locateImage'>;
}

export const OpenLimitedRelease = (props: OpenLimitedReleaseProps) => {
  const release = followSource(props.controls.hotelNews.hotelNews, (hotelNews) => hotelNews.limitedRelease);
  return (
    <Loading>
      <Show when={release()}>{(shown) => <LimitedReleaseCard release={shown()} controls={props.controls} />}</Show>
    </Loading>
  );
};
