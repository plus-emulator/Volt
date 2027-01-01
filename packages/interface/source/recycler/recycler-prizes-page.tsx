import type { RecyclerPrize } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { BubbleWords, type SpokenWords } from '../chat-bubble/bubble-words.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { FurnitureFront } from '../furniture-front/furniture-front.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { type PrizeDescriber, PrizeRows } from './prize-rows.tsx';
import styles from './recycler-prizes-page.module.css';

interface RecyclerPrizesPageProps {
  readonly controls: CatalogueControls;
}

interface PrizePreviewProps extends RecyclerPrizesPageProps {
  readonly prize: RecyclerPrize;
  readonly describe: PrizeDescriber;
}

const PrizePreview = (props: PrizePreviewProps) => {
  const furniture = () => {
    const { kind, typeId } = props.prize;
    return kind === 'chatStyle' ? undefined : { kind, typeId, state: '' };
  };
  const speech = (): SpokenWords => ({
    bubbleStyle: props.prize.typeId,
    isNameHidden: false,
    volume: 'talk',
    text: '',
    speaker: { name: props.controls.player.details?.name ?? '', figure: '', kind: 'player' },
  });
  return (
    <section class={styles['preview']}>
      <Show when={furniture()} fallback={<BubbleWords speech={speech()} />}>
        {(shown) => <FurnitureFront furniture={shown()} loadPainter={props.controls.loadFurniturePainter} />}
      </Show>
      <strong class={styles['name']}>{props.describe(props.prize).title}</strong>
    </section>
  );
};

export const RecyclerPrizesPage = (props: RecyclerPrizesPageProps) => {
  const readText = useWindowTexts();
  const { building, commands, recycler } = props.controls.recycling;
  const describer = createMemo(() => building.loadDescriber());
  const levels = followSource(recycler, ({ prizeLevels }) => prizeLevels);
  const [picked, setPicked] = createSignal<RecyclerPrize>();
  const chosen = () => picked() ?? levels()?.[0]?.prizes[0];
  const describe = ({ kind, typeId }: RecyclerPrize) =>
    kind === 'chatStyle' ? { title: '', iconUrl: '' } : describer()({ kind, typeId });
  loadPanelArt('recycler');
  onSettled(commands.requestPrizes);
  return (
    <div class={styles['page']}>
      <Show when={chosen()} fallback={<p class={styles['notice']}>{levels() ? '' : readText('generic.loading')}</p>}>
        {(prize) => <PrizePreview prize={prize()} describe={describe} controls={props.controls} />}
      </Show>
      <PrizeRows levels={levels() ?? []} describe={describe} chosen={chosen()} onChoose={setPicked} />
    </div>
  );
};
