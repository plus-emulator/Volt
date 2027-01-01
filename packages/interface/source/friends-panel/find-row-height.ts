import { isPhone } from '../is-phone.ts';

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 20;
const PHONE_ROW_HEIGHT = 57;

export const findRowHeight = (): number => (isPhone() ? PHONE_ROW_HEIGHT : ROW_HEIGHT);
