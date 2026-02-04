import { AxiosInstance } from 'axios';

import { GetPaginatedPayload, Paginated } from '../../interfaces/pagination';
import { transformPaginationToParamString } from '../../utils/queryParams';

import { PostResponseDto } from './posts';
import { createAxiosInstance } from './utils/createAxios';

export interface CollectionResponseDto {
  id: string;
  createdAt: number;
  updatedAt: number;
  title: string;
  subheader: string;
  image: string;
  publishedAt: number | null;
  upvotes: number;
  seenCount: number;
  downloadable: boolean;
  posts: PostResponseDto[];
  tags: string[];
}

export interface CollectionUpdateRequestDto {
  title: string;
  subheader: string;
  downloadable: boolean;
  tags: string[];
  postIds: string[];
  imagefile?: File;
}

export interface CollectionCreateRequestDto {
  title: string;
  subheader: string;
  downloadable: boolean;
  tags: string[];
  postIds: string[];
  imagefile?: File;
}

export class ApiCollectionService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/collection');
  }

  async getAllSelf(pagination: GetPaginatedPayload): Promise<Paginated<CollectionResponseDto>> {
    const { data } = await this.instance.get<Paginated<CollectionResponseDto>>(`/mediator${transformPaginationToParamString(pagination)}`);
    return data;
  }

  async getByIdSelf(id: string): Promise<CollectionResponseDto> {
    const { data } = await this.instance.get<CollectionResponseDto>(`/mediator/${id}`);
    return data;
  }

  async getAll(pagination: GetPaginatedPayload): Promise<Paginated<CollectionResponseDto>> {
    const { data } = await this.instance.get<Paginated<CollectionResponseDto>>(`${transformPaginationToParamString(pagination)}`);
    return data;
  }

  async getById(id: string): Promise<CollectionResponseDto> {
    const { data } = await this.instance.get<CollectionResponseDto>(`/${id}`);
    return data;
  }

  async deleteById(id: string): Promise<void> {
    await this.instance.delete(`/${id}`);
  }

  async getPosts(id: string, pagination: GetPaginatedPayload): Promise<Paginated<PostResponseDto>> {
    const { data } = await this.instance.get<Paginated<PostResponseDto>>(`${id}/posts${transformPaginationToParamString(pagination)}`);
    return data;
  }

  async updateCollection(id: string, payload: CollectionUpdateRequestDto): Promise<CollectionResponseDto> {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('subheader', payload.subheader);
    formData.append('downloadable', payload.downloadable.toString());
    formData.append('tags', JSON.stringify(payload.tags));
    formData.append('postIds', JSON.stringify(payload.postIds));

    if (payload.imagefile) {
      formData.append('imagefile', payload.imagefile);
    }

    const { data } = await this.instance.put<CollectionResponseDto>(`/${id}`, formData);
    return data;
  }

  async createCollection(payload: CollectionCreateRequestDto): Promise<CollectionResponseDto> {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('subheader', payload.subheader);
    formData.append('downloadable', payload.downloadable.toString());
    formData.append('tags', JSON.stringify(payload.tags));
    formData.append('postIds', JSON.stringify(payload.postIds));

    if (payload.imagefile) {
      formData.append('imagefile', payload.imagefile);
    }
    const { data } = await this.instance.post<CollectionResponseDto>('/', formData);
    return data;
  }

  async publishCollection(id: string): Promise<CollectionResponseDto> {
    const { data } = await this.instance.post<CollectionResponseDto>(`/${id}/publish`);
    return data;
  }
}
