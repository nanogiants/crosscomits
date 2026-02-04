import * as crypto from 'crypto';

const characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz~!@-#$';

export const generatePassword = (length: number) => {
  if (length < 10) {
    throw new Error('Password length must be greater than 10');
  }
  return Array.from(crypto.randomFillSync(new Uint32Array(length)))
    .map(x => characters[x % characters.length])
    .join('');
};
