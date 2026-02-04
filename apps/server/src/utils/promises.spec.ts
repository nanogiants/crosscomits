import { promiseAllWithProgressCallback } from './promises';

const test = <T = unknown>(ms: number, resolveValue: T) => {
  return new Promise<T>(resolve => {
    setTimeout(() => {
      resolve(resolveValue);
    }, ms);
  });
};

describe('promises', () => {
  describe('promiseAllWithProgressCallback', () => {
    it('should return progress', async () => {
      const setProgressMock = jest.fn();
      await promiseAllWithProgressCallback([test(100, ''), test(200, ''), test(300, ''), test(400, '')], setProgressMock);
      expect(setProgressMock).toHaveBeenCalledTimes(4);
      expect(setProgressMock).toHaveBeenNthCalledWith(1, 25);
      expect(setProgressMock).toHaveBeenNthCalledWith(2, 50);
      expect(setProgressMock).toHaveBeenNthCalledWith(3, 75);
      expect(setProgressMock).toHaveBeenNthCalledWith(4, 100);
    });
  });
});
