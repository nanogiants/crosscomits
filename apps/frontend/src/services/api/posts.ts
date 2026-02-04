import { AxiosInstance } from 'axios';
import { Descendant } from 'slate';

import { GetPaginatedPayload, Paginated } from '../../interfaces/pagination';
import { User } from '../../interfaces/user';
import { transformPaginationToParamString } from '../../utils/queryParams';

import { createAxiosInstance } from './utils/createAxios';

export type GetPostsSortBy = 'most-viewed' | 'newest' | 'most-popular';

export interface HymnContent {
  type: 'hymn';
  value: {
    hymn: string;
  };
}

export interface H5PContent {
  type: 'h5p';
  value: {
    h5p: {
      contentId: string;
    };
  };
}

export interface ArticleTextContent {
  type: 'text';
  value: {
    text: Descendant[];
  };
}

export interface ArticleLinkContent {
  type: 'link';
  value: {
    prefix: string;
    link: string;
  };
}

export type Tag = {
  id: string;
  name: string;
};

export type ArticleContent = ArticleTextContent | ArticleLinkContent;

export type PostContentType = ArticleContent[] | H5PContent[] | HymnContent[];

export type PostType = 'article' | 'h5p' | 'hymn';

interface PostResponseDtoBase {
  id: string;
  createdAt: number;
  updatedAt: number;
  title: string;
  subheader: string;
  image: string;
  publishedAt: number;
  downloadable: boolean;
  upvotes: number;
  seenCount: number;
  tags: Tag[];
  status: 'draft' | 'pending_moderation' | 'published' | 'rejected';
  user: User | null;
}

export interface PostArticleResponseDto extends PostResponseDtoBase {
  type: 'article';
  content: ArticleContent[];
}

export interface PostH5pResponseDto extends PostResponseDtoBase {
  type: 'h5p';
  content: H5PContent[];
}

export interface PostHymnResponseDto extends PostResponseDtoBase {
  type: 'hymn';
  content: HymnContent[];
}

export type PostResponseDto = PostArticleResponseDto | PostH5pResponseDto | PostHymnResponseDto;

export interface PostCreateRequestDtoBase {
  title: string;
  subheader: string;
  downloadable: boolean;
  tags: Tag[];
  imagefile?: File;
}
export interface PostArticleCreateRequestDto extends PostCreateRequestDtoBase {
  type: 'article';
  content: ArticleContent[];
}
export interface PostH5pCreateRequestDto extends PostCreateRequestDtoBase {
  type: 'h5p';
  content: H5PContent[];
}
export interface PostHymnCreateRequestDto extends PostCreateRequestDtoBase {
  type: 'hymn';
  content: HymnContent[];
}
export type PostCreateRequestDto = PostArticleCreateRequestDto | PostH5pCreateRequestDto | PostHymnCreateRequestDto;

type PostUpdateRequestDto = Omit<PostCreateRequestDto, 'type'>;

export class ApiPostService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/post');
  }

  async getAllSelf(pagination: GetPaginatedPayload): Promise<Paginated<PostResponseDto>> {
    const { data } = await this.instance.get<Paginated<PostResponseDto>>(`/mediator${transformPaginationToParamString(pagination)}`);
    return data;
  }

  async getByIdSelf(id: string): Promise<PostResponseDto> {
    const { data } = await this.instance.get<PostResponseDto>(`/mediator/${id}`);
    return data;
  }

  async getAll(pagination: GetPaginatedPayload): Promise<Paginated<PostResponseDto>> {
    const { data } = await this.instance.get<Paginated<PostResponseDto>>(`${transformPaginationToParamString(pagination)}`);
    return data;
  }

  async getById(id: string): Promise<PostResponseDto> {
    const { data } = await this.instance.get<PostResponseDto>(`/${id}`);
    return data;
  }

  async deleteById(id: string): Promise<void> {
    await this.instance.delete(`/${id}`);
  }

  async createPost(payload: PostCreateRequestDto): Promise<PostResponseDto> {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('subheader', payload.subheader);
    formData.append('downloadable', payload.downloadable.toString());
    formData.append('tags', JSON.stringify(payload.tags));
    formData.append('content', JSON.stringify(payload.content));
    formData.append('type', payload.type);

    if (payload.imagefile) {
      formData.append('imagefile', payload.imagefile);
    }
    const { data } = await this.instance.post<PostResponseDto>('/', formData);
    return data;
  }

  async updatePost(id: string, payload: PostUpdateRequestDto): Promise<PostResponseDto> {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('subheader', payload.subheader);
    formData.append('downloadable', payload.downloadable.toString());
    formData.append('tags', JSON.stringify(payload.tags));
    formData.append('content', JSON.stringify(payload.content));

    if (payload.imagefile) {
      formData.append('imagefile', payload.imagefile);
    }
    const { data } = await this.instance.put<PostResponseDto>(`/${id}`, formData);
    return data;
  }

  // Request publishing (for mediator workflow)
  async requestPublishPost(id: string): Promise<PostResponseDto> {
    const { data } = await this.instance.post<PostResponseDto>(`/${id}/request-publish`);
    return data;
  }

  // Approve publishing (for moderator workflow)
  async approvePost(id: string): Promise<PostResponseDto> {
    const { data } = await this.instance.post<PostResponseDto>(`/${id}/approve`);
    return data;
  }

  // Reject publishing (for moderator workflow)
  async rejectPost(id: string): Promise<PostResponseDto> {
    const { data } = await this.instance.post<PostResponseDto>(`/${id}/reject`);
    return data;
  }

  // Contact post author
  async contactAuthor(postId: string, payload: ContactAuthorDto): Promise<void> {
    await this.instance.post(`/${postId}/contact-author`, payload);
  }
}

export interface ContactAuthorDto {
  title: string;
  email: string;
  message: string;
}
