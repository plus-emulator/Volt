import { registerSharedHook, useSharedHook } from '@/state/useSharedHook';
import { isSafeExternalUrl, LocalizeText, localizeWithFallback, OpenUrl } from '../api';
import { useNotification } from './notification';

const useOnClickChatState = () => {
    const { showConfirm = null } = useNotification();

    // Also used for `auxclick`. Only the middle button opens a link there; the right button opens the browser menu.
    const onClickChat = (event: React.MouseEvent<HTMLElement>) => {
        if (event.button > 1) return;

        const link = event.target instanceof Element ? event.target.closest('a') : null;

        if (!link?.href) return;

        event.stopPropagation();
        event.preventDefault();

        const url = link.href;

        // Never open a URL that came from chat unless it is a plain web link —
        // a javascript:/data: href would otherwise run in our origin.
        if (!isSafeExternalUrl(url)) return;

        showConfirm(
            localizeWithFallback('chat.confirm.openurl', `Do you want to open this link? ${url}`, ['url'], [url]),
            () => {
                OpenUrl(url);
            },
            null,
            null,
            null,
            LocalizeText('generic.alert.title'),
            null
        );
    };

    return { onClickChat };
};

export const useOnClickChat = () => useSharedHook(useOnClickChatState);

registerSharedHook(useOnClickChatState);
