import { Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { ClothesName } from './clothes-name.tsx';
import styles from './mannequin-panel.module.css';

export const OutfitPreview = (props: { readonly figure: string }) => (
  <span class={styles['mannequin']}>
    <Loading>
      <FigureImage avatar={{ kind: 'player', figure: props.figure }} />
    </Loading>
  </span>
);

interface SavingViewProps {
  readonly name: string;
  readonly onSave: () => void;
  readonly onBack: () => void;
}

export const SavingView = (props: SavingViewProps) => (
  <>
    <div class={styles['story']}>
      <b class={styles['name']}>{props.name}</b>
      <p>Save the clothes you wear on this mannequin.</p>
    </div>
    <button class={styles['back']} type="button" onClick={() => props.onBack()}>
      &lt; Back
    </button>
    <PushButton onPress={props.onSave}>Save these clothes</PushButton>
  </>
);

interface StylingViewProps {
  readonly name: string;
  readonly onRename: (name: string) => void;
  readonly onRestyle: () => void;
  readonly onWear: () => void;
}

export const StylingView = (props: StylingViewProps) => (
  <div class={styles['controls']}>
    <ClothesName name={props.name} onRename={props.onRename} />
    <PushButton onPress={props.onRestyle}>Dress it again</PushButton>
    <PushButton onPress={props.onWear}>Wear these clothes</PushButton>
  </div>
);

interface VisitViewProps {
  readonly name: string;
  readonly canWear: boolean;
  readonly onWear: () => void;
  readonly onClose: () => void;
}

export const VisitView = (props: VisitViewProps) => (
  <Show
    when={props.canWear}
    fallback={
      <>
        <p class={styles['story']}>These clothes are made for the other gender. Change your gender first.</p>
        <PushButton onPress={props.onClose}>OK</PushButton>
      </>
    }
  >
    <div class={styles['story']}>
      <i class={styles['name']}>{props.name}</i>
      <p>Do you want to wear these clothes?</p>
    </div>
    <PushButton onPress={props.onWear}>Wear these clothes</PushButton>
  </Show>
);
