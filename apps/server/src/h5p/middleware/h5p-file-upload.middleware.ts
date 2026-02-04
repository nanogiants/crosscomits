import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import fileUpload from 'express-fileupload';

import { H5PConfigService } from '../services/h5p-config.service';

@Injectable()
export class H5PFileUploadMiddleware implements NestMiddleware {
  constructor(private readonly h5pConfigService: H5PConfigService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const config = this.h5pConfigService.getConfig();

    const fileUploadMiddleware = fileUpload({
      limits: { fileSize: config.maxTotalSize },
      useTempFiles: true,
      tempFileDir: this.h5pConfigService.getPaths().temporary,
    });

    // Apply the express-fileupload middleware
    fileUploadMiddleware(req, res, err => {
      if (err) {
        return next(err);
      }

      // Clean up temporary files after the response is sent
      res.on('finish', () => {
        if (req.files) {
          const files = Array.isArray(req.files) ? req.files : Object.values(req.files);
          files.forEach((file: any) => {
            if (file.tempFilePath) {
              // The file will be moved by the H5P library, so we don't need to delete it
              // The library handles cleanup of temp files
            }
          });
        }
      });

      next();
    });
  }
}
