import { IS_TOUCH, isUprightPhone } from '../is-phone.ts';

const ROW_HEIGHT = IS_TOUCH ? 44 : 20;
const PHONE_ROW_HEIGHT = 57;

export const findRowHeight = (): number => (isUprightPhone() ? PHONE_ROW_HEIGHT : ROW_HEIGHT);
