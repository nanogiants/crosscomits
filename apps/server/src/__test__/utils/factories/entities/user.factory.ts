import { User } from '../../../../user/entities/user.entity';

export const userFactory = (options: Partial<User> = {}): User => {
  return {
    id: options.id || 'user-1',
    email: options.email || 'test@user.com',
    password: options.password || 'hashedPassword',
    roles: options.roles || ['admin'],
    firstname: options.firstname || 'Test',
    lastname: options.lastname || 'User',
    emailPublic: options.emailPublic ?? true,
    description: options.description || 'Test description',
    phone: options.phone || '+491234567890',
    job: options.job || 'Test Job',
    img: options.img || 'test-image-id',
    collections: options.collections || [],
    posts: options.posts || [],
    createdAt: options.createdAt || new Date(),
    updatedAt: options.updatedAt || new Date(),
    h5pIds: [],
    type: options.type ?? '',
    name: options.name ?? '',
    ...options,
  };
};
