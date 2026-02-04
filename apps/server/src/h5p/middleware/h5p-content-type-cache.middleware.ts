import { contentTypeCacheExpressRouter } from '@lumieducation/h5p-express';
import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

import { H5PEditorService } from '../services/h5p-editor.service';

@Injectable()
export class H5PContentTypeCacheMiddleware implements NestMiddleware {
  constructor(private readonly editorService: H5PEditorService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Create the router for content type cache management
    const contentTypeCacheRouter = contentTypeCacheExpressRouter(this.editorService.getEditor().contentTypeCache);

    // Use the router
    contentTypeCacheRouter(req, res, next);
  }
}
