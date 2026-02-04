import fs from 'fs';
import path from 'path';

import { FileExtension } from '../enums/files';

import { base64ToFile, blobToBase64 } from './base64';
import { base64testImage } from './base64testimage';

const image = fs.readFileSync(path.join(__dirname, './base64testimage.png'));
const imageAsBlob = new Blob([image]);

describe('base64.ts', () => {
  describe('blobToBase64', () => {
    it('should return blob as base64 string', async () => {
      const base64testImageResult = await blobToBase64(imageAsBlob);
      expect(base64testImageResult).toEqual(base64testImage);
    });
  });
  describe('base64ToFile', () => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    global.fetch = vi.fn(() => {
      return Promise.resolve({
        blob: () => image,
      });
    });
    it('should return blob as base64 string', async () => {
      const file = await base64ToFile(base64testImage, 'test');
      expect(file.name).toEqual(`test.${FileExtension.PNG}`);
    });
  });
});
