import { untrack } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface MysteryBoxPanelProps {
  readonly isOwn: boolean;
  readonly onRelease: () => void;
}

const OWNER_KEYS = {
  title: 'mysterybox.dialog.owner.title',
  subtitle: 'mysterybox.dialog.owner.subtitle',
  waiting: 'mysterybox.dialog.owner.waiting',
  cancel: 'mysterybox.dialog.owner.cancel',
} as const;
const KEY_HOLDER_KEYS = {
  title: 'mysterybox.dialog.other.title',
  subtitle: 'mysterybox.dialog.other.subtitle',
  waiting: 'mysterybox.dialog.other.waiting',
  cancel: 'mysterybox.dialog.other.cancel',
} as const;

export const MysteryBoxPanel = (props: MysteryBoxPanelProps) => {
  const readText = useWindowTexts();
  const keys = untrack(() => props.isOwn) ? OWNER_KEYS : KEY_HOLDER_KEYS;
  return (
    <Panel title={readText(keys.title)} frame="illumina" rules={{ dragArea: 'none' }} onClose={props.onRelease}>
      <PanelBody>
        <strong>{readText(keys.subtitle)}</strong>
        <p>{readText(keys.waiting)}</p>
        <ButtonRow>
          <LookButton look="etched" onPress={props.onRelease}>
            {readText(keys.cancel)}
          </LookButton>
        </ButtonRow>
      </PanelBody>
    </Panel>
  );
};
