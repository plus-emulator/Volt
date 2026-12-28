import '@volt/interface/design-tokens.css';
import { render } from '@solidjs/web';
import { LoadingScreen } from '@volt/interface';

const hotelElement = document.querySelector('#hotel');
if (!hotelElement) throw new Error('The page has no #hotel element');

render(() => <LoadingScreen />, hotelElement);
