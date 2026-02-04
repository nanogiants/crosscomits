import { SetMetadata } from '@nestjs/common';

import { AccessRole } from '../types';

export const AccessRoles = (...roles: AccessRole[]) => SetMetadata('accessRoles', roles);
