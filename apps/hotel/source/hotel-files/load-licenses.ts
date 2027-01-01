import type { License } from '@volt/interface';
import { isListOf, isRecordOf, isText } from '@volt/world';

const isLicenseList = isListOf(
  isRecordOf<License>({ name: isText, version: isText, identifier: isText, text: isText }),
);

export const loadLicenses = async (): Promise<readonly License[]> => {
  const response = await fetch('licenses.json');
  const licenses: unknown = await response.json();
  if (!isLicenseList(licenses)) throw new Error('licenses.json is incomplete');
  return licenses;
};
