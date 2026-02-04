import { getSumOfArray, insertAt, moveInArray, removeAt, removeDuplicates, replaceAt, sortByKey, sumArrays } from './array';

describe('array.ts', () => {
  describe('insertAt', () => {
    describe('given number', () => {
      it('should item insert at given position', () => {
        const initial = [0, 1, 2];
        const inserted = insertAt(initial, 1, 4);
        expect(inserted).toEqual([0, 4, 1, 2]);
      });
    });
    describe('given object', () => {
      it('should item insert at given position', () => {
        const initial = [{ a: 1 }, { a: 2 }, { a: 3 }];
        const inserted = insertAt(initial, 1, { a: 4 });
        expect(inserted).toEqual([{ a: 1 }, { a: 4 }, { a: 2 }, { a: 3 }]);
      });
    });
    describe('given out of bounds index', () => {
      it('should insert insert at last index', () => {
        const initial = [0, 1, 2];
        const inserted = insertAt(initial, 666, 4);
        expect(inserted).toEqual([0, 1, 2, 4]);
      });
    });
  });

  describe('replaceAt', () => {
    describe('given number', () => {
      it('should remove at given position', () => {
        const initial = [0, 1, 2];
        const inserted = replaceAt(initial, 1, 5);
        expect(inserted).toEqual([0, 5, 2]);
      });
    });
    describe('given object', () => {
      it('should remove at given position', () => {
        const initial = [{ a: 1 }, { a: 2 }, { a: 3 }];
        const inserted = replaceAt(initial, 2, { a: 5 });
        expect(inserted).toEqual([{ a: 1 }, { a: 2 }, { a: 5 }]);
      });
    });
    describe('given out of bounds index', () => {
      it('should insert at last', () => {
        const initial = [0, 1, 2];
        const inserted = replaceAt(initial, 666, 4);
        expect(inserted).toEqual([0, 1, 2, 4]);
      });
    });
  });

  describe('removeAt', () => {
    describe('given number', () => {
      it('should remove at given position', () => {
        const initial = [0, 1, 2];
        const inserted = removeAt(initial, 1);
        expect(inserted).toEqual([0, 2]);
      });
    });
    describe('given object', () => {
      it('should remove at given position', () => {
        const initial = [{ a: 1 }, { a: 2 }, { a: 3 }];
        const inserted = removeAt(initial, 1);
        expect(inserted).toEqual([{ a: 1 }, { a: 3 }]);
      });
    });
    describe('given out of bounds index', () => {
      it('should not remove', () => {
        const initial = [0, 1, 2];
        const inserted = removeAt(initial, 666);
        expect(inserted).toEqual([0, 1, 2]);
      });
    });
  });

  describe('moveInArray', () => {
    describe('given number', () => {
      it('should move', () => {
        const initial = [0, 1, 2, 3];
        const inserted = moveInArray(initial, 1, 3);
        expect(inserted).toEqual([0, 2, 3, 1]);
      });
    });
    describe('given object', () => {
      it('should move', () => {
        const initial = [{ a: 1 }, { a: 2 }, { a: 3 }, { a: 4 }];
        const inserted = moveInArray(initial, 3, 1);
        expect(inserted).toEqual([{ a: 1 }, { a: 4 }, { a: 2 }, { a: 3 }]);
      });
    });
  });

  describe('sumArrays', () => {
    describe('given equal sized arrays', () => {
      it('should sum correctly', () => {
        const array1 = [0, 1, 2, 3];
        const array2 = [5, 6, 4, 32];
        const array3 = [53, 3, 7, 18];
        const sum = sumArrays([array1, array2, array3]);
        expect(sum).toEqual([58, 10, 13, 53]);
      });
    });
    describe('given not equal sized arrays', () => {
      it('should sum correctly', () => {
        const array1 = [0, 2, 3];
        const array2 = [5, 6, 4, 32];
        const array3 = [53, 3, 7];
        const sum = sumArrays([array1, array2, array3]);
        expect(sum).toEqual([58, 11, 14, 32]);
      });
    });
    describe('given empty array', () => {
      it('should sum correctly', () => {
        const array1: number[] = [];
        const array2 = [5, 6, 4, 32];
        const array3 = [53, 3, 7, 7];
        const sum = sumArrays([array1, array2, array3]);
        expect(sum).toEqual([58, 9, 11, 39]);
      });
    });
  });

  describe('removeDuplicates', () => {
    describe('given strings', () => {
      it('should remove duplicates', () => {
        const array = ['a', 'a', 'b', 'c', 'c'];
        const result = removeDuplicates(array);
        expect(result).toEqual(['a', 'b', 'c']);
      });
    });
    describe('given objects', () => {
      it('should remove duplicates', () => {
        const array = [
          { id: 1, value: 'a' },
          { id: 1, value: 'a' },
          { id: 2, value: 'b' },
          { id: 2, value: 'b' },
          { id: 3, value: 'c' },
          { id: 4, value: 'c' },
        ];
        const result = removeDuplicates(array);
        expect(result).toEqual([
          { id: 1, value: 'a' },
          { id: 2, value: 'b' },
          { id: 3, value: 'c' },
          { id: 4, value: 'c' },
        ]);
      });
    });
    describe('given arrays', () => {
      it('should remove duplicates', () => {
        const array = [
          [1, 'a'],
          [1, 'a'],
          [2, 'b'],
          [2, 'b'],
          [3, 'c'],
          [4, 'c'],
        ];
        const result = removeDuplicates(array);
        expect(result).toEqual([
          [1, 'a'],
          [2, 'b'],
          [3, 'c'],
          [4, 'c'],
        ]);
      });
    });
  });
  describe('sortByKey', () => {
    it('should sort', () => {
      const initial = [{ mediacentreOrder: 1 }, { mediacentreOrder: 2 }, { mediacentreOrder: 0 }];
      const sorted = sortByKey(initial, 'mediacentreOrder');
      expect(sorted[0].mediacentreOrder).toEqual(0);
      expect(sorted[1].mediacentreOrder).toEqual(1);
      expect(sorted[2].mediacentreOrder).toEqual(2);
    });
  });

  describe('getSumOfArray', () => {
    it('should return the sum of the array', () => {
      expect(getSumOfArray([1, 2, 3])).toEqual(6);
      expect(getSumOfArray([1, 2, 3, 4])).toEqual(10);
      expect(getSumOfArray([1, 2, 3, 4, 5])).toEqual(15);
      expect(getSumOfArray([1, 2, 3, 4, 5, 6])).toEqual(21);
    });
  });
});
