import { For } from 'solid-js';
import styles from './market-details.module.css';

interface ChartDay {
  readonly dayOffset: number;
  readonly amount: number;
}

interface PriceChartProps {
  readonly title: string;
  readonly dayCount: number;
  readonly days: readonly ChartDay[];
}

const CHART_WIDTH = 320;
const PLOT_TOP = 6;
const PLOT_HEIGHT = 187;
const DIGIT_WIDTH = 6;
const GRID_LINES = [0, 1, 2, 3, 4, 5];

const roundUp = (amount: number): number => {
  const step = 10 ** Math.max(String(amount).length - 1, 0);
  return Math.max(1, Math.ceil(amount / step) * step);
};

export const PriceChart = (props: PriceChartProps) => {
  const highest = () => roundUp(Math.max(0, ...props.days.map(({ amount }) => amount)));
  const plotStart = () => String(highest()).length * DIGIT_WIDTH + 4;
  const plotWidth = () => CHART_WIDTH - plotStart();
  const locate = ({ amount, dayOffset }: ChartDay): string => {
    const x = CHART_WIDTH + (plotWidth() * dayOffset) / Math.max(1, props.dayCount);
    return `${x},${PLOT_TOP + PLOT_HEIGHT * (1 - amount / highest())}`;
  };
  const locateLine = (line: number): number => PLOT_TOP + ((PLOT_HEIGHT - 1) / 5) * line + 0.5;
  return (
    <svg class={styles['chart']} viewBox={`0 0 ${CHART_WIDTH} 200`} role="img" aria-label={props.title}>
      <text x={plotStart() - 3} y="10">
        {highest()}
      </text>
      <text x={plotStart() - 3} y="197">
        0
      </text>
      <line x1={plotStart() + 0.5} x2={plotStart() + 0.5} y1={PLOT_TOP} y2={PLOT_TOP + PLOT_HEIGHT} />
      <For each={GRID_LINES}>
        {(line) => <line x1={plotStart()} x2={CHART_WIDTH} y1={locateLine(line)} y2={locateLine(line)} />}
      </For>
      <polyline points={props.days.map(locate).join(' ')} />
    </svg>
  );
};
