import { IContentMetadata, IEditorModel, IPlayerModel } from '@lumieducation/h5p-server';
import { AxiosInstance } from 'axios';

import { createAxiosInstance } from './utils/createAxios';

export type GetPostsSortBy = 'most-viewed' | 'newest' | 'most-popular';

export interface CreateH5PContentRequestDTO {
  library: string;
  params: {
    params: unknown;
    metadata: IContentMetadata;
  };
}

export interface CreateH5PContentResponseDTO {
  contentId: string;
  metadata: IContentMetadata;
}

export interface UpdateH5PContentRequestDTO {
  library: string;
  params: {
    params: unknown;
    metadata: IContentMetadata;
  };
}

export interface UpdateH5PContentResponseDTO {
  contentId: string;
  metadata: IContentMetadata;
}

export type GetEditH5PContentResponseDTO = IEditorModel;

export interface GetPlayH5PContentRequestDTO {
  contentId: string;
  contextId?: string;
  asUserId?: string;
  readOnlyState?: boolean;
}

export type GetPlayH5PContentResponseDTO = IPlayerModel;

export interface GetAllH5PContentResponseDTO {
  contentId: string;
  title: string;
  mainLibrary: string;
}

export class ApiH5PService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/h5p-content');
  }

  async list() {
    const { data } = await this.instance.get<GetAllH5PContentResponseDTO[]>(`/`);
    return data;
  }

  async deleteContent(contentId: string) {
    const { data } = await this.instance.delete<void>(`/${contentId}`);
    return data;
  }

  async create(requestBody: CreateH5PContentRequestDTO) {
    const { data } = await this.instance.post<CreateH5PContentResponseDTO>(`/`, requestBody);
    return data;
  }

  async update(contentId: string, requestBody: UpdateH5PContentRequestDTO) {
    const { data } = await this.instance.patch<UpdateH5PContentResponseDTO>(`/${contentId}`, requestBody);
    return data;
  }

  async getEdit(contentId: string) {
    const { data } = await this.instance.get<GetEditH5PContentResponseDTO>(`/${contentId}/edit`);
    return data;
  }

  async getPlay(payload: GetPlayH5PContentRequestDTO) {
    const { contentId, contextId, asUserId, readOnlyState } = payload;
    const query = new URLSearchParams();
    if (contextId) {
      query.append('contextId', contextId);
    }
    if (asUserId) {
      query.append('asUserId', asUserId);
    }
    if (readOnlyState === true) {
      query.append('readOnlyState', 'yes');
    }
    const queryString = query.toString();
    const queryStringWithPrefix = queryString ? `?${queryString}` : '';
    const { data } = await this.instance.get<GetPlayH5PContentResponseDTO>(`/${contentId}/play${queryStringWithPrefix}`);
    return data;
  }
}
