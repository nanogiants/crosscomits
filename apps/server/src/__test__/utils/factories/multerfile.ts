import { Readable } from 'stream';

export const multerFileFactory = (options: Partial<Express.Multer.File>): Express.Multer.File => {
  return {
    fieldname: 'file',
    originalname: 'file.mp4',
    encoding: '',
    mimetype: 'video/mp4',
    size: 100,
    stream: new Readable(),
    destination: 'destination',
    filename: 'file.mp4',
    path: 'something',
    buffer: Buffer.from('one,two,three'),
    ...options,
  };
};
