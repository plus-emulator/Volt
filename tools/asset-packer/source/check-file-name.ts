const FILE_NAME = /^[\w-][\w.-]*$/;

export const checkFileName = (name: string): string => {
  if (!FILE_NAME.test(name)) throw new Error(`${JSON.stringify(name)} cannot be the name of a file`);
  return name;
};
