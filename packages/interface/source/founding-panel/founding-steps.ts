import type { GroupFormPage } from '../group-form/group-form-page.ts';

interface FoundingStep {
  readonly page: GroupFormPage;
  readonly label: string;
  readonly title: string;
  readonly text: string;
}

const FIRST_STEP: FoundingStep = {
  page: 'identity',
  label: 'Step 1',
  title: 'Group Identity',
  text: 'Describe Your Group Here',
};

export const FOUNDING_STEPS: readonly FoundingStep[] = [
  FIRST_STEP,
  { page: 'badge', label: 'Step 2', title: "Create Your Group's Badge", text: 'Wear it with pride :)' },
  {
    page: 'colors',
    label: 'Step 3',
    title: 'Select Group Colors',
    text: 'These colors can be used to customize your Group furniture',
  },
  { page: 'final', label: 'Buy Group', title: 'Ready to Go!', text: 'Purchase your Group' },
];

export const findStep = (index: number): FoundingStep => FOUNDING_STEPS[index] ?? FIRST_STEP;
