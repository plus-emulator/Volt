import { findPrintId, type PhotoReply, readPhotoDetails } from '@volt/world';

export const readPhotoReply = (details: string): PhotoReply => {
  const { readText } = readPhotoDetails(details);
  const path = readText('url');
  const printId = findPrintId(path);
  return {
    requestId: readText('requestId'),
    shotId: readText('draftId'),
    print: printId ? { id: printId, path } : undefined,
  };
};
