import { createMemo, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';

interface CoinPictureProps {
  readonly credits: number;
  readonly isDark: boolean;
}

const BALANCES = [
  { least: 100, name: 'high' },
  { least: 20, name: 'medium' },
  { least: 1, name: 'low' },
];

const LoadedPicture = (props: { readonly art: string }) => {
  loadPanelArt(props.art);
  return <ArtIcon name={props.art} title="" />;
};

export const CoinPicture = (props: CoinPictureProps) => {
  const art = createMemo(() => {
    const balance = BALANCES.find(({ least }) => props.credits >= least)?.name ?? 'zero';
    return `coin-chest-${props.isDark ? 'dark' : 'light'}-${balance}`;
  });
  return (
    <Show when={art()} keyed>
      {(name) => <LoadedPicture art={name} />}
    </Show>
  );
};
