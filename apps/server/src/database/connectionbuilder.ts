import { DataSource, DataSourceOptions } from 'typeorm';

import { InviteToken } from '../auth/entities/invitetoken.entity';
import { Collection } from '../collection/entities/collection.entity';
import { CollectionPost } from '../collection/entities/collectionPost.entity';
import { ConfigService } from '../config/config.service';
import { Notification } from '../notification/entities/notification.entity';
import { Post } from '../post/entities/post.entity';
import { Tag } from '../tag/entities/tag.entity';
import { User } from '../user/entities/user.entity';

import { Initial1750844517784 } from './migrations/1750844517784-initial';
import { AddStatusToPost1750860050639 } from './migrations/1750860050639-AddStatusToPost';
import { ExtendPostStatus1750918840425 } from './migrations/1750918840425-ExtendPostStatus';
import { AddNotifications1750920000000 } from './migrations/1750920000000-AddNotifications';
import { AddNotificationsUpdate1756109189475 } from './migrations/1756109189475-AddNotificationsUpdate';
import { H5PPermissions1756109725316 } from './migrations/1756109725316-H5PPermissions';

export const getDatabaseConfig: (configService: ConfigService) => DataSourceOptions = () => {
  return {
    type: 'mysql',
    host: configService.get('DATABASE_HOST'),
    port: configService.get('DATABASE_PORT'),
    username: configService.get('DATABASE_USER'),
    password: configService.get('DATABASE_PASSWORD'),
    database: configService.get('DATABASE'),
    entities: [User, Post, Collection, CollectionPost, Tag, InviteToken, Notification],
    migrations: [
      Initial1750844517784,
      AddStatusToPost1750860050639,
      ExtendPostStatus1750918840425,
      AddNotifications1750920000000,
      AddNotificationsUpdate1756109189475,
      H5PPermissions1756109725316,
    ],
    migrationsRun: false,
    synchronize: false,
    logging: false,
  };
};

const configService = new ConfigService();

export default new DataSource(getDatabaseConfig(configService));
