import { describeTargets, type Measurement, nameVerdict, type Report } from './report.ts';

const writeRow = (cells: readonly string[]): string => `| ${cells.join(' | ')} |`;

const writeValue = ({ hasPassed, value }: Measurement): string =>
  hasPassed === undefined ? value : `${value} (${nameVerdict(hasPassed)})`;

export const writeMarkdown = ({ device, targets, trials, warnings }: Report): string => {
  const labels = trials[0]?.measurements.map(({ label }) => label) ?? [];
  const headings = ['', ...trials.map(({ name }) => name)];
  return [
    '# Volt benchmark',
    '',
    ...warnings.map((warning) => `**${warning}**\n`),
    ...Object.entries(device).map(([name, value]) => `- ${name}: ${value}`),
    '',
    describeTargets(targets),
    '',
    writeRow(headings),
    writeRow(headings.map(() => '---')),
    ...labels.map((label, position) =>
      writeRow([
        label,
        ...trials.map(({ measurements }) => {
          const measurement = measurements[position];
          return measurement ? writeValue(measurement) : '';
        }),
      ]),
    ),
    '',
  ].join('\n');
};
