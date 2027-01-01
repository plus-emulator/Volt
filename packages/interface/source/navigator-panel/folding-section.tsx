import type { RoomSection } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { nameSection } from '../name-section.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { CardSpot } from './create-card-spot.ts';
import styles from './room-sections.module.css';
import { SectionButtons } from './section-buttons.tsx';
import { SectionRooms } from './section-rooms.tsx';

const OFFICIAL_CATEGORY = 'official_view';

const hasEvents = (category: string): boolean =>
  category === 'roomads_view' || category === 'new_ads' || category.startsWith('eventcategory__');

interface FoldingSectionProps {
  readonly section: RoomSection;
  readonly category: string;
  readonly controls: NavigatorControls;
  readonly cardSpot: CardSpot;
}

export const FoldingSection = (props: FoldingSectionProps) => {
  const { choices, navigator, player } = props.controls;
  const readText = useWindowTexts();
  const canSeePictures = followSource(player, (source) => source.canUseCamera);
  const isFolded = followSource(navigator, (source) => source.isFolded(props.section.code));
  return (
    <div class={styles['section']} data-extent={props.section.extent}>
      <details
        open={!isFolded()}
        onToggle={({ currentTarget: { open } }) => {
          if (open === isFolded()) choices.foldSection(props.section.code, !open);
        }}
      >
        <summary
          class={styles['title']}
          title={readText(`navigator.tooltip.category.${isFolded() ? 'expand' : 'collapse'}`)}
        >
          {props.section.title || nameSection(readText, props.section.code)}
        </summary>
        <Show when={!isFolded()}>
          <SectionRooms
            section={props.section}
            hasPictures={props.section.hasPictures && (canSeePictures() || props.category === OFFICIAL_CATEGORY)}
            hasEventNames={hasEvents(props.category)}
            controls={props.controls}
            cardSpot={props.cardSpot}
          />
        </Show>
      </details>
      <SectionButtons
        section={props.section}
        canChooseView={canSeePictures() && !isFolded()}
        controls={props.controls}
      />
    </div>
  );
};
