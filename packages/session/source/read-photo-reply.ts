import { findPrintId, type PhotoReply } from '@volt/world';

const parseDetails = (details: string): ReadonlyMap<string, unknown> => {
  try {
    const parsed: unknown = JSON.parse(details);
    return new Map(typeof parsed === 'object' && parsed !== null ? Object.entries(parsed) : []);
  } catch {
    return new Map();
  }
};

export const readPhotoReply = (details: string): PhotoReply => {
  const parsed = parseDetails(details);
  const readText = (name: string): string => {
    const text = parsed.get(name);
    return typeof text === 'string' ? text : '';
  };
  const path = readText('url');
  const printId = findPrintId(path);
  return {
    requestId: readText('requestId'),
    shotId: readText('draftId'),
    print: printId ? { id: printId, path } : undefined,
  };
};
