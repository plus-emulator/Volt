const TEST_PATH =
  /(?:^|\/)(?:__tests__|__mocks__|tests?|specs?|e2e)\/|(?:^|\/)tests?\.[a-z.]+$|[/._-](?:specs?|tests|e2e|mocks?)\.[a-z.]+$|[._]test\.[a-z.]+$/;

export const isTestPath = (path: string): boolean => !path.endsWith('.md') && TEST_PATH.test(path);
