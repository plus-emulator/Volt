import { useWiredTexts } from '../wired-texts.tsx';
import styles from './room-settings-page.module.css';
import parts from './wired-parts.module.css';
import { WiredSelect } from '../wired-select/wired-select.tsx';

interface TimeZoneSlotProps {
  readonly chosen: string;
  readonly canChange: boolean;
  readonly onChange: (timeZone: string) => void;
}

const USUAL_TIME_ZONE = 'UTC';
const TIME_ZONES = [USUAL_TIME_ZONE, ...Intl.supportedValuesOf('timeZone')];

export const TimeZoneSlot = (props: TimeZoneSlotProps) => {
  const text = useWiredTexts();
  const title = () => text('wiredmenu.settings.room_settings.timezone');
  const chosen = () => props.chosen || USUAL_TIME_ZONE;
  return (
    <div class={[parts['slot'], styles['choice']]}>
      <h5 class={styles['title']}>{title()}</h5>
      <WiredSelect
        title={title()}
        options={[...new Set([chosen(), ...TIME_ZONES])].map((zone) => ({ value: zone, title: zone }))}
        value={chosen()}
        isDisabled={!props.canChange}
        onChange={props.onChange}
      />
    </div>
  );
};
