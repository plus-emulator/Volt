const TEST_PATH = /(?:^|\/)(?:__tests__|__mocks__|tests?|e2e)\/|\.(?:test|spec|e2e)\.[a-z]+$/;
const TEST_PACKAGE =
  /^(?:@playwright\/|@testing-library\/|@vitest\/|@jest\/|cypress$|fast-check$|happy-dom$|jasmine$|jest$|jsdom$|mocha$|playwright$|vitest$)/;

export const isTestPath = (path: string): boolean => TEST_PATH.test(path);
export const isTestPackage = (packageName: string): boolean => TEST_PACKAGE.test(packageName);
