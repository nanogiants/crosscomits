import { vi } from 'vitest';

import { User } from '../interfaces/user';

import { useUserStore } from './user';

vi.mock('../services/api', () => ({
  apiService: {
    auth: {
      logout: vi.fn().mockResolvedValue(undefined),
    },
  },
}));

describe('userStore.ts', () => {
  const user: User = {
    id: 'id',
    email: 'm.moorcock@elric.com',
    createdAt: '',
    updatedAt: '',
    firstname: 'Michael',
    lastname: 'Moorcock',
    description: '',
    address: {
      street: '',
      streetNumber: '',
      city: '',
      zip: '',
    },
    emailPublic: false,
    phone: '',
    job: '',
    languages: [],
    interests: [],
    tags: [],
    collectionsCount: 0,
    postsCount: 0,
    img: null,
    roles: ['admin'],
  };

  afterEach(() => {
    useUserStore.setState({ user: null });
    vi.clearAllMocks();
  });

  it('should set and get user', () => {
    useUserStore.getState().setUser(user);
    expect(useUserStore.getState().user).toEqual(user);
  });

  it('should logout user', async () => {
    useUserStore.getState().setUser(user);
    await useUserStore.getState().logout();
    expect(useUserStore.getState().user).toBeNull();
  });
});
