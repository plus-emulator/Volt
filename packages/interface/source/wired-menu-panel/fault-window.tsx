import type { WiredFault } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './fault-window.module.css';

interface FaultWindowProps {
  readonly fault: WiredFault;
  readonly onClose: () => void;
}

const FAULT_RULES: WindowRules = { size: [337, 'auto'], place: [35, 30], margins: [33, 1, 1] };
const EXPLANATION_KEYS: ReadonlyMap<string, WiredTextKey> = new Map([
  ['EXECUTION_CAP', 'wiredmenu.error_info.0'],
  ['DELAYED_EVENTS_CAP', 'wiredmenu.error_info.1'],
  ['EXECUTOR_OVERLOAD', 'wiredmenu.error_info.2'],
  ['MARKED_AS_HEAVY', 'wiredmenu.error_info.3'],
  ['KILLED', 'wiredmenu.error_info.4'],
  ['RECURSION_TIMEOUT', 'wiredmenu.error_info.5'],
  ['TOO_MANY_VARIABLES', 'wiredmenu.error_info.6'],
  ['GROUP_INVITATION_LIMIT', 'wiredmenu.error_info.9'],
  ['CAMERA_NOT_CONTROLLED', 'wiredmenu.error_info.10'],
  ['CINEMATIC_SPEECH_LIMIT', 'wiredmenu.error_info.11'],
  ['TRAX_PACK_NOT_IN_ROOM', 'wiredmenu.error_info.12'],
]);
const UNOFFICIAL_EXPLANATIONS: ReadonlyMap<string, string> = new Map([
  ['TRANSACTION_FAILURE', 'A chest or contract could not give what it promised. The log says why.'],
  ['PLACEMENT_FAILURE', 'Wired tried to put furniture on a tile where it does not fit.'],
  ['VARIABLE_FX_LIMIT', 'More variables are shown in the room than the hotel allows.'],
]);

export const FaultWindow = (props: FaultWindowProps) => {
  const text = useWiredTexts();
  const explanation = (): string => {
    const key = EXPLANATION_KEYS.get(props.fault.name);
    return key ? text(key) : (UNOFFICIAL_EXPLANATIONS.get(props.fault.name) ?? '');
  };
  return (
    <Panel title={text('wiredmenu.error_info.title')} rules={FAULT_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <h4 class={styles['name']}>{props.fault.name}</h4>
        <span class={styles['category']}>
          <ArtIcon name={props.fault.isWarning ? 'wired-warning' : 'wired-error'} title="" />
        </span>
        <p class={styles['explanation']}>{explanation().replaceAll('<br>', '\n')}</p>
      </div>
    </Panel>
  );
};
