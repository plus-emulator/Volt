import { Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ClothesName } from './clothes-name.tsx';
import styles from './mannequin-panel.module.css';

const quoteName = (name: string): string => (name === '' ? '' : `'${name}'`);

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

export const SavingView = (props: SavingViewProps) => {
  const text = useWindowTexts();
  return (
    <>
      <div class={styles['story']}>
        <b class={styles['name']}>{quoteName(props.name)}</b>
        <p>{text('mannequin.widget.savetext')}</p>
      </div>
      <button class={styles['back']} type="button" onClick={() => props.onBack()}>
        {text('mannequin.widget.back')}
      </button>
      <LookButton look="thick" onPress={props.onSave}>
        {text('mannequin.widget.save')}
      </LookButton>
    </>
  );
};

interface StylingViewProps {
  readonly name: string;
  readonly onRename: (name: string) => void;
  readonly onRestyle: () => void;
  readonly onWear: () => void;
}

export const StylingView = (props: StylingViewProps) => {
  const text = useWindowTexts();
  return (
    <div class={styles['controls']}>
      <ClothesName name={props.name} onRename={props.onRename} />
      <LookButton look="thick" onPress={props.onRestyle}>
        {text('mannequin.widget.style')}
      </LookButton>
      <PushButton onPress={props.onWear}>{text('mannequin.widget.wear')}</PushButton>
    </div>
  );
};

interface VisitViewProps {
  readonly name: string;
  readonly canWear: boolean;
  readonly onWear: () => void;
  readonly onClose: () => void;
}

export const VisitView = (props: VisitViewProps) => {
  const text = useWindowTexts();
  return (
    <Show
      when={props.canWear}
      fallback={
        <>
          <p class={styles['story']}>{text('mannequin.widget.wronggender')}</p>
          <LookButton look="thick" onPress={props.onClose}>
            {text('generic.ok')}
          </LookButton>
        </>
      }
    >
      <div class={styles['story']}>
        <i class={styles['name']}>{quoteName(props.name)}</i>
        <p>{text('mannequin.widget.weartext')}</p>
      </div>
      <LookButton look="thick" onPress={props.onWear}>
        {text('mannequin.widget.wear')}
      </LookButton>
    </Show>
  );
};

interface ClubViewProps {
  readonly onJoinClub: () => void;
}

export const ClubView = (props: ClubViewProps) => {
  const text = useWindowTexts();
  return (
    <>
      <span class={styles['club']} />
      <p class={styles['story']} data-club="">
        {text('mannequin.widget.clubnotification')}
      </p>
      <LookButton look="thick" onPress={props.onJoinClub}>
        {text('mannequin.widget.getclub')}
      </LookButton>
    </>
  );
};
