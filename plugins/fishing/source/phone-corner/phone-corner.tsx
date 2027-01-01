import type { ParentProps } from 'solid-js';
import styles from './phone-corner.module.css';

export const IS_PHONE = matchMedia('(pointer: coarse) and ((width < 37.5rem) or (height < 37.5rem))').matches;

export const PhoneCorner = (props: ParentProps) => <div class={styles['corner']}>{props.children}</div>;
