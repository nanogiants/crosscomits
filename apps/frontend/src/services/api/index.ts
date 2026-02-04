import { ApiAdministrationService } from './administration';
import { ApiAuthService } from './auth';
import { ApiCollectionService } from './collections';
import { ApiH5PService } from './h5p';
import { ApiHymnService } from './hymn';
import { ApiImageService } from './image';
import { ApiModerationService } from './moderation';
import { ApiNotificationService } from './notifications';
import { ApiPostService } from './posts';
import { ApiTagService } from './tags';
import { ApiUserService } from './user';

export const apiService = {
  auth: new ApiAuthService(),
  user: new ApiUserService(),
  collection: new ApiCollectionService(),
  post: new ApiPostService(),
  tags: new ApiTagService(),
  h5p: new ApiH5PService(),
  hymn: new ApiHymnService(),
  moderation: new ApiModerationService(),
  administration: new ApiAdministrationService(),
  image: new ApiImageService(),
  notification: new ApiNotificationService(),
};
