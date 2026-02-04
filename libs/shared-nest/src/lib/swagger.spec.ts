import { Test } from '@nestjs/testing';

import { createSwaggerDocs } from './swagger';

describe('swagger', () => {
  describe('createSwaggerDocs', () => {
    it('should work', async () => {
      const module = await Test.createTestingModule({
        providers: [],
      }).compile();
      const app = module.createNestApplication();
      createSwaggerDocs(app, {
        title: 'Crosscom ITS API',
        description: 'The API for the Crosscom ITS application',
        version: '1.0',
        tags: [],
        path: 'docs',
      });
      expect(app).toBeDefined();
    });
  });
});
