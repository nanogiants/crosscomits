import { libraryAdministrationExpressRouter } from '@lumieducation/h5p-express';
import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

import { H5PEditorService } from '../services/h5p-editor.service';

@Injectable()
export class H5PLibraryAdminMiddleware implements NestMiddleware {
  constructor(private readonly editorService: H5PEditorService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Create the router for library administration
    const libraryAdminRouter = libraryAdministrationExpressRouter(this.editorService.getEditor());

    // Use the router
    libraryAdminRouter(req, res, next);
  }
}
