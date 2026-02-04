import { AxiosInstance } from 'axios';

import { GetPaginatedPayload, Paginated } from '../../interfaces/pagination';
import { User } from '../../interfaces/user';
import { transformPaginationToParamString } from '../../utils/queryParams';

import { CollectionResponseDto } from './collections';
import { createAxiosInstance } from './utils/createAxios';

export interface UserUpdateDto {
  firstname: string;
  lastname: string;
  description: string;
  job: string;
  email: string;
  emailPublic?: boolean;
  phone: string;
  imagefile: File | null;
}

export class ApiUserService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/user');
  }

  async getSelf() {
    const { data } = await this.instance.get<User>('/self');
    return data;
  }

  async getAllMediators(pagination: GetPaginatedPayload): Promise<Paginated<User>> {
    const { data } = await this.instance.get<Paginated<User>>(`mediators/${transformPaginationToParamString(pagination)}`);
    return data;
  }

  async getMediatorById(userId: string): Promise<User> {
    const { data } = await this.instance.get<User>(`/mediators/${userId}`);
    return data;
  }

  async getCollections(userId: string, pagination: GetPaginatedPayload): Promise<Paginated<CollectionResponseDto>> {
    const { data } = await this.instance.get<Paginated<CollectionResponseDto>>(
      `${userId}/collections${transformPaginationToParamString(pagination)}`,
    );
    return data;
  }

  async updateProfile(payload: UserUpdateDto): Promise<User> {
    const formData = new FormData();
    formData.append('firstname', payload.firstname);
    formData.append('lastname', payload.lastname);
    formData.append('description', payload.description);
    formData.append('email', payload.email);
    formData.append('emailPublic', payload.emailPublic ? 'true' : 'false');
    formData.append('phone', payload.phone);
    formData.append('job', payload.job);

    if (payload.imagefile) {
      formData.append('imagefile', payload.imagefile);
    }

    const { data: responseData } = await this.instance.put<User>('/self', formData);
    return responseData;
  }
}
