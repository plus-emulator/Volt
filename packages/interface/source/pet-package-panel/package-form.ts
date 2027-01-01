export const LONGEST_PET_NAME = 16;

export interface PackageForm {
  readonly name: string;
  readonly onInput: (name: string) => void;
  readonly onUnpack: () => void;
  readonly onCancel: () => void;
}
