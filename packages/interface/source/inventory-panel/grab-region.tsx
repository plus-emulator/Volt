import styles from './grab-region.module.css';

interface GrabRegionProps {
  readonly title: string;
  readonly onPress: () => void;
  readonly onPull?: (() => void) | undefined;
}

export const GrabRegion = (props: GrabRegionProps) => (
  <button
    class={styles['region']}
    type="button"
    tabindex={-1}
    aria-label={props.title}
    onClick={() => props.onPress()}
    onPointerLeave={({ currentTarget, pointerType }) => {
      if (pointerType === 'mouse' && currentTarget.matches(':active')) props.onPull?.();
    }}
  />
);
