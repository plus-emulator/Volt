import type { RoomSection } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-sections.module.css';

interface SectionButtonsProps {
  readonly section: RoomSection;
  readonly controls: NavigatorControls;
}

export const SectionButtons = (props: SectionButtonsProps) => {
  const { choices, navigator } = props.controls;
  return (
    <div class={styles['view']}>
      <PushButton onPress={() => choices.showPictures(props.section.code, !props.section.hasPictures)}>
        {props.section.hasPictures ? 'Show list' : 'Show pictures'}
      </PushButton>
      <Switch>
        <Match when={props.section.extent === 'shortened'}>
          <PushButton onPress={() => navigator.expandSection(props.section.code)}>More rooms</PushButton>
        </Match>
        <Match when={props.section.extent === 'expanded'}>
          <PushButton onPress={navigator.leaveSection}>Back</PushButton>
        </Match>
      </Switch>
    </div>
  );
};
