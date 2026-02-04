import { Tag } from '../../../../tag/entities/tag.entity';

export const tagFactory = (options: Partial<Tag> = {}): Tag => {
  return {
    id: options.id || 'tag-1',
    name: options.name || 'Test Tag',
    createdAt: options.createdAt || new Date(),
    updatedAt: options.updatedAt || new Date(),
    ...options,
  };
};
