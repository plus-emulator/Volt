import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './mystery-prize-panel.module.css';

interface Prize {
  readonly kind: 'floor' | 'wall';
  readonly typeId: number;
}

interface MysteryPrizePanelProps {
  readonly product: Prize;
  readonly starUrl: string;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly onClose: () => void;
}

const PRIZE_RULES: WindowRules = { size: [430, 'auto'], place: 'center' };
const PRIZE_DIRECTION = 2;
const PLAIN_STATE = '0';

export const MysteryPrizePanel = (props: MysteryPrizePanelProps) => {
  const readText = useWindowTexts();
  const paint = async ({ kind, typeId }: Prize) =>
    (await props.loadFurniturePainter({ kind, typeId, state: PLAIN_STATE }))?.paint(PRIZE_DIRECTION, PLAIN_STATE);
  return (
    <Panel title={readText('mysterybox.reward.text')} frame="illumina" rules={PRIZE_RULES} onClose={props.onClose}>
      <div class={styles['prize']}>
        <p>{readText('mysterybox.reward.title')}</p>
        <span class={styles['star']}>
          <img src={props.starUrl} alt="" />
          <LoadedImage source={props.product} load={paint} />
        </span>
        <LookButton look="etched-bright" onPress={props.onClose}>
          {readText('mysterybox.reward.close')}
        </LookButton>
      </div>
    </Panel>
  );
};
