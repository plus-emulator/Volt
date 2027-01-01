import { render } from '@solidjs/web';
import '@volt/hotel/room-canvas.css';
import '@volt/interface/design-tokens.css';
import '@volt/interface/window-foundation.css';
import { BenchmarkPage } from './benchmark-page/benchmark-page.tsx';

const container = document.querySelector('.benchmark');
if (!container) throw new Error('The page has no benchmark element');

render(() => <BenchmarkPage />, container);
