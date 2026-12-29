interface PhotoDetails {
  readonly readText: (name: string) => string;
  readonly readNumber: (name: string) => number;
}

const parseDetails = (text: string): ReadonlyMap<string, unknown> => {
  try {
    const details: unknown = JSON.parse(text);
    return new Map(typeof details === 'object' && details !== null ? Object.entries(details) : []);
  } catch {
    return new Map();
  }
};

export const readPhotoDetails = (text: string): PhotoDetails => {
  const details = parseDetails(text);
  return {
    readText: (name) => {
      const detail = details.get(name);
      return typeof detail === 'string' ? detail : '';
    },
    readNumber: (name) => Number(details.get(name)) || 0,
  };
};
