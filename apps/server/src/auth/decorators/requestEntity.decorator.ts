import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import { User } from '../../user/entities/user.entity';

export const RequestEntity = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.user as User;
});
