export const loadPicture = async (url: string): Promise<HTMLImageElement | undefined> => {
  const picture = new Image();
  picture.crossOrigin = 'anonymous';
  picture.src = url;
  try {
    await picture.decode();
    return picture;
  } catch {
    return undefined;
  }
};
