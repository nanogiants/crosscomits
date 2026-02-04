import { generatePassword } from './password';

describe('password', () => {
  describe('generatePassword', () => {
    describe('given length is less than 10', () => {
      it('should throw error', () => {
        expect.assertions(1);
        try {
          generatePassword(9);
        } catch (error) {
          expect(error.message).toEqual('Password length must be greater than 10');
        }
      });
    });
    describe('given length is greater or equal than 10', () => {
      it('should return password', () => {
        const password = generatePassword(10);
        expect(password).toHaveLength(10);
        expect(password).toMatch(/^[0-9A-Za-z~!@#$-]{10}$/);
      });
    });
  });
});
