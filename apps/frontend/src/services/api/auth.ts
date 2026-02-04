import { AxiosInstance } from 'axios';

import { AccessRole, User } from '../../interfaces/user';

import { createAxiosInstance } from './utils/createAxios';

export interface LoginResponseDto {
  user: User;
}

export interface CreateInviteTokenRequestDto {
  roles: AccessRole[];
}

export class ApiAuthService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/auth');
  }

  async login(payload: { email: string; password: string }) {
    const { data } = await this.instance.post<LoginResponseDto>('/login', {
      ...payload,
    });

    return data;
  }

  async logout() {
    const { data } = await this.instance.post('/logout');
    return data;
  }

  async register(payload: { email: string; password: string; password2: string; token: string; firstname: string; lastname: string }) {
    const { data } = await this.instance.post<LoginResponseDto>('/register', {
      ...payload,
    });
    return data;
  }

  async createInviteToken(payload: CreateInviteTokenRequestDto) {
    const { data } = await this.instance.post<{ token: string }>('/create-invite-token', payload);
    return data.token;
  }
}
