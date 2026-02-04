import { AxiosInstance } from 'axios';

import { createAxiosInstance } from './utils/createAxios';

export class ApiHymnService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/hymn');
  }

  async delete(hymnId: string) {
    const { data } = await this.instance.delete<void>(`/${hymnId}`);
    return data;
  }
}
