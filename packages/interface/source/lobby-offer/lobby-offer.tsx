import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './lobby-offer.module.css';

interface LobbyOfferProps {
  readonly locateImage: HotelControls['locateImage'];
  readonly onAccept: () => void;
  readonly onClose: () => void;
}

const OFFER_RULES: WindowRules = { size: [382, 222], place: [20, 20], margins: [33, 1, 3] };

export const LobbyOffer = (props: LobbyOfferProps) => {
  loadPanelArt('lobby-offer');
  const readText = useWindowTexts();
  return (
    <Panel title={readText('notification.notification.nux.popup.title')} rules={OFFER_RULES} onClose={props.onClose}>
      <div class={styles['offer']}>
        <img class={styles['picture']} src={props.locateImage('nux/NUXroom_prompt.png')} alt="" />
        <p class={styles['summary']}>{readText('nux.offer.noob.lobby.summary')}</p>
        <div class={styles['accept']}>
          <PushButton onPress={props.onAccept}>{readText('nux.offer.noob.lobby.button')}</PushButton>
        </div>
      </div>
    </Panel>
  );
};
