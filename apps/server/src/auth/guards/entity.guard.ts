import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { User } from '../../user/entities/user.entity';
import { AccessRole } from '../types';

@Injectable()
export class EntityGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const classEntitites = this.reflector.get<AccessRole[]>('accessRoles', context.getClass());
    const methodEntities = this.reflector.get<AccessRole[]>('accessRoles', context.getHandler());

    if (!classEntitites && !methodEntities) {
      return true;
    }

    // merge class and method entities and remove duplicates
    const accessRoles = [...new Set([...(classEntitites || []), ...(methodEntities || [])])];

    const request = context.switchToHttp().getRequest();
    const entity = request.user as User;

    return entity.roles.some(role => accessRoles.includes(role));
  }
}
