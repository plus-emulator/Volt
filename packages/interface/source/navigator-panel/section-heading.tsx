import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { nameSection } from '../name-section.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { RoomLine } from './list-room-lines.ts';
import styles from './room-sections.module.css';
import { SectionButtons } from './section-buttons.tsx';

interface SectionHeadingProps {
  readonly roomLine: RoomLine;
  readonly controls: Pick<HotelControls, 'navigator' | 'player'>;
}

export const SectionHeading = (props: SectionHeadingProps) => {
  const { player } = props.controls;
  const { commands } = props.controls.navigator;
  const readText = useWindowTexts();
  const section = () => props.roomLine.section;
  const canSeePictures = followSource(player, (source) => source.canUseCamera);
  return (
    <div
      class={[styles['line'], styles['heading']]}
      data-part="section"
      data-extent={section().extent}
      data-last={props.roomLine.isLast ? '' : undefined}
    >
      <button
        class={styles['title']}
        type="button"
        title={readText(`navigator.tooltip.category.${props.roomLine.isFolded ? 'expand' : 'collapse'}`)}
        aria-expanded={props.roomLine.isFolded ? 'false' : 'true'}
        onClick={() => commands.foldSection(section().code, !props.roomLine.isFolded)}
      >
        {section().title || nameSection(readText, section().code)}
      </button>
      <SectionButtons
        section={section()}
        canChooseView={canSeePictures() && !props.roomLine.isFolded}
        controls={props.controls.navigator}
      />
    </div>
  );
};
