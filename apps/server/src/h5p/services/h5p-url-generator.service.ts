import * as H5P from '@lumieducation/h5p-server';
import { Injectable } from '@nestjs/common';

import { H5PConfigService } from './h5p-config.service';

@Injectable()
export class H5PUrlGeneratorService {
  private urlGenerator: H5P.IUrlGenerator;

  constructor(private h5pConfigService: H5PConfigService) {
    // TODO: add csrfProtection stuff
    const h5pConfig = this.h5pConfigService.getConfig();
    this.urlGenerator = new H5P.UrlGenerator(h5pConfig);
  }
  getGenerator(): H5P.IUrlGenerator {
    return this.urlGenerator;
  }
}
