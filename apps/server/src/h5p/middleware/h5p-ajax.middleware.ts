import { h5pAjaxExpressRouter } from '@lumieducation/h5p-express';
import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

import { AuthService } from '../../auth/auth.service';
import { H5PConfigService } from '../services/h5p-config.service';
import { H5PEditorService } from '../services/h5p-editor.service';
import { getAnonymousH5PUser } from '../utils/anonymoususer';

@Injectable()
export class H5PAjaxMiddleware implements NestMiddleware {
  ajaxRouter: ReturnType<typeof h5pAjaxExpressRouter>;
  constructor(
    private readonly editorService: H5PEditorService,
    private readonly configService: H5PConfigService,
    private readonly authService: AuthService,
  ) {
    const paths = this.configService.getPaths();
    // Create the router with all routes enabled
    this.ajaxRouter = h5pAjaxExpressRouter(
      this.editorService.getEditor(),
      paths.h5pCore,
      paths.h5pEditor,
      {
        routeGetAjax: true,
        routePostAjax: true,
        handleErrors: true,
      },
      'auto', // Use auto language detection
    );
  }

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req?.cookies?.['auth_token'];
      if (token) {
        const payload = await this.authService.decodeToken(token);
        const user = await this.authService.findUserByJwt(payload);
        if (!user) {
          throw new UnauthorizedException('User not found');
        }
        req['user'] = user;
      } else {
        req['user'] = getAnonymousH5PUser(); // Set an anonymous user if no user is found
      }
    } catch {
      throw new UnauthorizedException();
    }
    // Use the router
    this.ajaxRouter(req, res, next);
  }
}
