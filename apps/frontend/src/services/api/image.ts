import { AxiosInstance } from 'axios';

import { createAxiosInstance } from './utils/createAxios';

const PUBLIC_IMAGE_DIRECTORY = 'wysiwyg/images/';

export class ApiImageService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/image/wysiwyg');
  }

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('imagefile', file);

    const { data } = await this.instance.post<string>('/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return data;
  }

  async deleteImage(imageUrl: string): Promise<void> {
    const extractedName = imageUrl.split(PUBLIC_IMAGE_DIRECTORY)[1];
    if (!extractedName) {
      throw new Error('Invalid image URL format');
    }
    await this.instance.delete(`/${extractedName}`);
  }
}
