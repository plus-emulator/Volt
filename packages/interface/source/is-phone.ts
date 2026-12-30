import { createSignal } from 'solid-js';

export const IS_PHONE = matchMedia('(pointer: coarse) and ((width < 37.5rem) or (height < 37.5rem))').matches;

const phoneScreen = matchMedia('(pointer: coarse) and (width < 37.5rem)');
const [isPhone, setPhone] = createSignal(phoneScreen.matches);

phoneScreen.addEventListener('change', ({ matches }) => setPhone(matches));

export { isPhone };
