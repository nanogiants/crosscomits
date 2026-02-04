import { Injectable } from '@nestjs/common';

import { version } from '../../package.json';

@Injectable()
export class AppService {
  getData(): { message: string } {
    return { message: `Hello New API Version ${version}` };
  }
}
