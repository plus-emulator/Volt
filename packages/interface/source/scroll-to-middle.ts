export const scrollToMiddle = (field: HTMLElement | undefined): void => {
  field?.scrollTo((field.scrollWidth - field.clientWidth) / 2, (field.scrollHeight - field.clientHeight) / 2);
};
