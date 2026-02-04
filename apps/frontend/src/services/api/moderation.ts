import { AxiosInstance } from 'axios';

import { GetPaginatedPayload, Paginated } from '../../interfaces/pagination';
import { transformPaginationToParamString } from '../../utils/queryParams';

import { PostResponseDto } from './posts';
import { createAxiosInstance } from './utils/createAxios';

export type ModerationResponseDto = PostResponseDto;

export class ApiModerationService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/moderation');
  }

  async getAll(pagination: GetPaginatedPayload): Promise<Paginated<ModerationResponseDto>> {
    const { data } = await this.instance.get<Paginated<ModerationResponseDto>>(`${transformPaginationToParamString(pagination)}`);
    return data;
  }

  async getById(id: string): Promise<ModerationResponseDto> {
    const { data } = await this.instance.get<ModerationResponseDto>(`/${id}`);
    return data;
  }
}
