import { AxiosInstance } from 'axios';

import { GetPaginatedPayload, Paginated } from '../../interfaces/pagination';
import { User } from '../../interfaces/user';
import { transformPaginationToParamString } from '../../utils/queryParams';

import { createAxiosInstance } from './utils/createAxios';

export type AdministrationResponseDto = User;

export class ApiAdministrationService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/administration');
  }

  async getAll(pagination: GetPaginatedPayload): Promise<Paginated<AdministrationResponseDto>> {
    const { data } = await this.instance.get<Paginated<AdministrationResponseDto>>(`${transformPaginationToParamString(pagination)}`);
    return data;
  }

  async updateUserModeratorRole(userId: string, isModerator: boolean): Promise<User> {
    console.log({ isModerator });
    const { data } = await this.instance.patch<User>(`/user/${userId}/roles/moderator`, { isModerator });
    return data;
  }
}
