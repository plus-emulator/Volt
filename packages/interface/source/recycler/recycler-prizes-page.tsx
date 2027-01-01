import type { PrizeLevel, RecyclerPrize } from '@volt/world';
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BubbleWords, type SpokenWords } from '../chat-bubble/bubble-words.tsx';
import { BubblePreview } from '../bubble-preview/bubble-preview.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { FurnitureFront } from '../furniture-front/furniture-front.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { loadPanelArt } from '../panel-art.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './recycler-prizes-page.module.css';

const LEVEL_NAMES = {
  1: 'recycler.prizes.category.1',
  2: 'recycler.prizes.category.2',
  3: 'recycler.prizes.category.3',
  4: 'recycler.prizes.category.4',
  5: 'recycler.prizes.category.5',
  6: 'recycler.prizes.category.6',
} as const;
const STAR_COLORS = ['bronze', 'silver', 'gold', 'diamond', 'ruby', 'pink', 'green', 'grey'];

const isNamedLevel = (level: number): level is keyof typeof LEVEL_NAMES => level in LEVEL_NAMES;

interface RecyclerPrizesPageProps {
  readonly controls: CatalogueControls;
}

interface PrizeListProps {
  readonly describe: (prize: RecyclerPrize) => { readonly title: string; readonly iconUrl: string };
  readonly chosen: RecyclerPrize | undefined;
  readonly onChoose: (prize: RecyclerPrize) => void;
}

const PrizePreview = (
  props: Pick<PrizeListProps, 'describe'> & RecyclerPrizesPageProps & { readonly prize: RecyclerPrize },
) => {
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

const PrizeLevelBox = (props: PrizeListProps & { readonly level: PrizeLevel }) => {
  const readText = useWindowTexts();
  const name = (): string => (isNamedLevel(props.level.level) ? readText(LEVEL_NAMES[props.level.level]) : '');
  return (
    <section class={styles['level']}>
      <h4 class={styles['heading']}>
        <ArtIcon name={`prize-star-${STAR_COLORS[props.level.level - 1] ?? 'bronze'}`} title="" />
        {name()}
        <Show when={props.level.level > 1}>
          <span>-</span>
          <em>{readText('recycler.prizes.odds', { odds: `1:${props.level.odds}` })}</em>
        </Show>
      </h4>
      <div class={styles['prizes']}>
        <For each={props.level.prizes}>
          {(prize) => (
            <IconCell
              title={props.describe(prize).title}
              label={props.describe(prize).title}
              iconUrl={props.describe(prize).iconUrl}
              isSelected={props.chosen === prize}
              onSelect={() => props.onChoose(prize)}
            >
              <Show when={prize.kind === 'chatStyle'}>
                <BubblePreview bubbleStyle={prize.typeId} />
              </Show>
            </IconCell>
          )}
        </For>
      </div>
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
      <div class={[styles['levels'], scrollStyles['thin']]}>
        <For each={levels() ?? []} keyed={({ level }) => level}>
          {(level) => <PrizeLevelBox level={level()} describe={describe} chosen={chosen()} onChoose={setPicked} />}
        </For>
      </div>
    </div>
  );
};
