import { Show } from 'solid-js';
import { isWebAddress } from '../is-web-address.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bot-bubble.module.css';

export const BotHelpLink = (props: { readonly address: string | undefined }) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.address && isWebAddress(props.address) && props.address}>
      {(address) => (
        <a class={styles['help']} href={address()} target="_blank" rel="noreferrer">
          {readText('bot.skill.chatter.configuration.help.link')}
        </a>
      )}
    </Show>
  );
};
