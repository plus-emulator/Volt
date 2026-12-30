import { readBadgeDisplay } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Plaque } from '../plaque/plaque.tsx';
import { useWindowTexts } from '../window-texts.tsx';

export const BadgeDisplayPanel = (props: LivePanelProps) => {
  const readText = useWindowTexts();
  const { loadDescriber, locateBadge } = props.controls.badges;
  const furniture = followFurniture(props);
  const display = () => readBadgeDisplay(furniture());
  const describer = createMemo(() => loadDescriber());
  return (
    <Loading>
      <Show
        when={display().badgeCode}
        fallback={
          <Panel title={readText('widget.furni.badge_display.title')} onClose={props.onClose}>
            <PanelBody>This display holds no badge.</PanelBody>
          </Panel>
        }
      >
        {(badgeCode) => (
          <Plaque
            metal="gold"
            title={describer()(badgeCode()).title}
            imageUrl={locateBadge(badgeCode())}
            text={describer()(badgeCode()).text}
            date={display().date}
            name={display().ownerName}
            onClose={props.onClose}
          />
        )}
      </Show>
    </Loading>
  );
};
