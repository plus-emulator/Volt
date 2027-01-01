import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './requirement-card.module.css';

interface RespectRefusalProps {
  readonly reason: 'audience' | 'stage';
  readonly locateImage: (path: string) => string;
  readonly onClose: () => void;
}

const REFUSAL_RULES: WindowRules = { size: [369, 220], place: 'center' };
const LEAST_AUDIENCE = 6;

export const RespectRefusal = (props: RespectRefusalProps) => {
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('respect.giving.failed.title')}
      frame="illumina"
      rules={REFUSAL_RULES}
      onClose={props.onClose}
    >
      <div class={styles['respect']}>
        <div>
          <h3>{readText('respect.giving.failed.caption')}</h3>
          <p>{readText(`respect.giving.failed.no.${props.reason}`, { users: LEAST_AUDIENCE })}</p>
        </div>
        <img src={props.locateImage(`notifications/habbo_talent_show_${props.reason}.png`)} alt="" />
        <LookButton look="thick" onPress={props.onClose}>
          {readText('respect.giving.failed.button')}
        </LookButton>
      </div>
    </Panel>
  );
};
