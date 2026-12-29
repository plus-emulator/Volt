import type { WiredVariable } from '@volt/world';
import type { WiredPageProps } from './wired-page-props.ts';

export interface VariablePageProps extends WiredPageProps {
  readonly variable: WiredVariable;
}
