import { readResolution } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { Plaque } from '../plaque/plaque.tsx';
import { useWindowTexts } from '../window-texts.tsx';

export const ResolutionPlaque = (props: FurniturePanelProps<'badges' | 'room'>) => {
  const readText = useWindowTexts();
  const furniture = followFurniture(props);
  const resolution = () => readResolution(furniture());
  const describer = createMemo(() => props.controls.badges.loadDescriber());
  const engrave = (): string => {
    const { text, title } = describer()(resolution().badgeCode);
    return readText('resolution.engraving.text', { badgename: title, badgedesc: `\n${text}` });
  };
  return (
    <Loading>
      <Show
        when={resolution().stage === 'achieved'}
        fallback={
          <PlainAlert
            title={readText('resolution.failed.title')}
            text={`${readText('resolution.failed.subtitle')}\n\n${readText('resolution.failed.text')}`}
            onClose={props.onClose}
          />
        }
      >
        <Plaque
          metal="silver"
          title={readText('widget.furni.badge_display.title')}
          text={engrave()}
          date={resolution().date}
          name={resolution().playerName}
          onClose={props.onClose}
        />
      </Show>
    </Loading>
  );
};
