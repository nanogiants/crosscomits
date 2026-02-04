import { AxiosInstance } from 'axios';

import { Tag } from './posts';
import { createAxiosInstance } from './utils/createAxios';

export class ApiTagService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/tags');
  }

  async getAllTags(): Promise<Tag[]> {
    const { data } = await this.instance.get<Tag[]>('/');
    return data;
  }

  async createTag(name: string): Promise<Tag> {
    const { data } = await this.instance.post<Tag>('/', { name });
    return data;
  }
}
