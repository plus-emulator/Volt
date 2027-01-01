import { createMemo, For } from 'solid-js';
import styles from './market-details.module.css';

interface ChartDay {
  readonly dayOffset: number;
  readonly amount: number;
}

interface PriceChartProps {
  readonly title: string;
  readonly days: readonly ChartDay[];
}

const CHART_WIDTH = 320;
const PLOT_TOP = 4.93;
const PLOT_HEIGHT = 190.14;
const SHOWN_DAYS = 30;
const DIGIT_WIDTH = 6;
const TEXT_START = 2;
const HIGHEST_BASELINE = 10;
const LOWEST_BASELINE = 199;
const GRID_LINES = [0, 1, 2, 3, 4, 5];

const roundUp = (amount: number): number => {
  const step = 10 ** Math.max(String(amount).length - 1, 0);
  return Math.max(1, Math.ceil(amount / step) * step);
};

export const PriceChart = (props: PriceChartProps) => {
  const highest = createMemo(() => roundUp(Math.max(0, ...props.days.map(({ amount }) => amount))));
  const textWidth = () => String(highest()).length * DIGIT_WIDTH;
  const plotStart = () => textWidth() + 2.44;
  const plotWidth = () => CHART_WIDTH - plotStart();
  const locate = ({ amount, dayOffset }: ChartDay): string => {
    const x = CHART_WIDTH + (plotWidth() * dayOffset) / SHOWN_DAYS;
    return `${x},${PLOT_TOP + PLOT_HEIGHT * (1 - amount / highest())}`;
  };
  const locateLine = (line: number): number => PLOT_TOP + ((PLOT_HEIGHT - 1) / 5) * line;
  return (
    <svg class={styles['chart']} viewBox={`0 0 ${CHART_WIDTH} 200`} role="img" aria-label={props.title}>
      <text x={TEXT_START} y={HIGHEST_BASELINE}>
        {highest()}
      </text>
      <text x={textWidth() - DIGIT_WIDTH + TEXT_START + 1} y={LOWEST_BASELINE}>
        0
      </text>
      <line x1={plotStart()} x2={plotStart()} y1={PLOT_TOP} y2={PLOT_TOP + PLOT_HEIGHT} />
      <For each={GRID_LINES}>
        {(line) => <line x1={plotStart()} x2={CHART_WIDTH - 1} y1={locateLine(line)} y2={locateLine(line)} />}
      </For>
      <polyline points={props.days.map(locate).join(' ')} />
    </svg>
  );
};
