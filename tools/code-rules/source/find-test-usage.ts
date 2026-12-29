const TEST_PATH =
  /(?:^|\/)(?:__tests__|__mocks__|tests?|specs?|e2e)\/|(?:^|\/)tests?\.[a-z.]+$|[/._-](?:specs?|tests|e2e|mocks?)\.[a-z.]+$|[._]test\.[a-z.]+$/;
const TEST_PACKAGE =
  /(?:^|[@/-])(?:ava|chai|cypress|fast-check|happy-dom|jasmine|jest|jsdom|karma|mocha|msw|playwright|qunit|sinon|storybook|tap|testcafe|testing-library|uvu|vitest|webdriverio)(?:$|[/-])/;

export const isTestPath = (path: string): boolean => !path.endsWith('.md') && TEST_PATH.test(path);
export const isTestPackage = (packageName: string): boolean => TEST_PACKAGE.test(packageName);
