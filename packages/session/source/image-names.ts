const IMAGE_NAME = /^[\w-]+$/;
const IMAGE_PATH = /^(?:[\w-]+\/)*[\w-]+\.[a-z]+$/i;

export const keepImageName = (name: string): string => (IMAGE_NAME.test(name) ? name : '');

export const keepImagePath = (path: string): string => (IMAGE_PATH.test(path) ? path : '');
