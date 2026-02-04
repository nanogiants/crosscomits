import { objectEntriesGeneric, objectKeysGeneric } from './object';

describe('object', () => {
  describe('objectEntriesGeneric', () => {
    it('should return diff', () => {
      expect(objectEntriesGeneric({})).toEqual([]);
    });
  });
  describe('objectKeysGeneric', () => {
    it('should return diff', () => {
      expect(objectKeysGeneric({})).toEqual([]);
    });
  });
});
