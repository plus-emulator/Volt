import { Show } from 'solid-js';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface PurchaseAlertProps {
  readonly title?: string | undefined;
  readonly notice: string;
  readonly onClose: () => void;
}

export const PurchaseAlert = (props: PurchaseAlertProps) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.notice}>
      {(notice) => (
        <PlainAlert
          title={props.title ?? readText('catalog.alert.purchaseerror.title')}
          text={notice()}
          onClose={props.onClose}
        />
      )}
    </Show>
  );
};
