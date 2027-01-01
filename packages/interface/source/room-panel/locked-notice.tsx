import { Show } from 'solid-js';
import { createHelpOpener } from '../help-page-opener.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './locked-notice.module.css';

const LOCK_HELP_PAGE = 'builders-club/faq';

export const LockedNotice = (props: { readonly navigation: NavigatorControls }) => {
  const text = useWindowTexts();
  const openHelp = createHelpOpener(props.navigation, LOCK_HELP_PAGE);
  return (
    <div class={styles['notice']}>
      <h4>{text('notification.builders_club.room_locked.title')}</h4>
      <p class={styles['message']}>{text('notification.builders_club.room_locked.message')}</p>
      <Show when={openHelp}>
        {(open) => <PushButton onPress={open()}>{text('notification.builders_club.room_locked.linkTitle')}</PushButton>}
      </Show>
    </div>
  );
};
