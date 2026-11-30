import { WiredFxArrowProgressBar } from './WiredFxArrowBar';
import { WiredFxBlockProgressBar } from './WiredFxBlockBar';
import { WiredFxBossHealthBar, WiredFxClassicMiniProgressBar, WiredFxClassicProgressBar, WiredFxHealthProgressBar } from './WiredFxClassicBars';
import { WiredFxLevelDetails, WiredFxLevelWithProgress } from './WiredFxLevels';
import { WiredFxBakedColorNumberDisplay, WiredFxRecolorableNumberDisplay } from './WiredFxNumberDisplay';
import { WiredFxRenderer, WiredFxRendererContext } from './WiredFxRenderer';
import { WiredFxStripedProgressBar } from './WiredFxStripedBar';
import { WiredFxThermometerHealthPoints } from './WiredFxThermometer';

type RendererFactory = (context: WiredFxRendererContext) => WiredFxRenderer;

/** AIR variablefx_renderer_mapping: renderer id to renderer class. */
const FACTORIES: Record<number, RendererFactory> = {
    0: (context) => new WiredFxClassicProgressBar(context),
    1: (context) => new WiredFxClassicMiniProgressBar(context),
    2: (context) => new WiredFxBlockProgressBar(context),
    3: (context) => new WiredFxStripedProgressBar(context),
    4: (context) => new WiredFxArrowProgressBar(context),
    10: (context) => new WiredFxHealthProgressBar(context),
    13: (context) => new WiredFxThermometerHealthPoints(context),
    20: (context) => new WiredFxLevelWithProgress(context),
    21: (context) => new WiredFxLevelDetails(context),
    100: (context) => new WiredFxBossHealthBar(context),
    200: (context) => new WiredFxRecolorableNumberDisplay(context),
    201: (context) => new WiredFxBakedColorNumberDisplay(context)
};

export const hasWiredFxRenderer = (rendererId: number): boolean => rendererId in FACTORIES;

export const createWiredFxRenderer = (context: WiredFxRendererContext): WiredFxRenderer | null => FACTORIES[context.config.rendererId]?.(context) ?? null;
