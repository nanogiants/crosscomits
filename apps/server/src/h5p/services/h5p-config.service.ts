import * as H5P from '@lumieducation/h5p-server';
import { Injectable } from '@nestjs/common';
import * as fs from 'fs-extra';
import * as path from 'path';

import { ConfigService } from '../../config/config.service';
import { assetsDir, h5pAssetsDir } from '../../directories';
import { H5PPaths } from '../interfaces/h5p-paths.interface';

@Injectable()
export class H5PConfigService {
  private config: H5P.IH5PConfig;
  private paths: H5PPaths;

  constructor(private readonly configService: ConfigService) {}

  async initialize(): Promise<void> {
    // Initialize paths from environment variables or defaults
    this.initializePaths();

    // Ensure directories exist
    await this.ensureDirectories();

    try {
      // Use assets folder

      const configPath = path.join(assetsDir, 'h5p-config.json');

      // Create default config if it doesn't exist
      if (!(await fs.pathExists(configPath))) {
        throw new Error(`H5P config file not found at ${configPath}. Please create it.`);
      }

      // Load config
      const storage = new H5P.fsImplementations.JsonStorage(configPath);
      console.log({ storage });
      this.config = await new H5P.H5PConfig(storage).load();
      console.log(this.config);
    } catch (error) {
      console.error('Failed to initialize H5P config:', error);
      throw error;
    }
  }

  private initializePaths(): void {
    this.paths = {
      h5pCore: path.join(h5pAssetsDir, 'core'),
      h5pEditor: path.join(h5pAssetsDir, 'editor'),
      libraries: path.join(h5pAssetsDir, 'libraries'),
      content: path.join(h5pAssetsDir, 'content'),
      temporary: path.join(h5pAssetsDir, 'temporary-storage'),
      userData: path.join(h5pAssetsDir, 'user-data'),
    };
  }

  private async ensureDirectories(): Promise<void> {
    await Promise.all(Object.values(this.paths).map(dirPath => fs.ensureDir(dirPath)));
  }

  getConfig(): H5P.IH5PConfig {
    if (!this.config) {
      throw new Error('H5P config not initialized');
    }
    return this.config;
  }

  getPaths(): H5PPaths {
    if (!this.paths) {
      throw new Error('H5P paths not initialized');
    }
    return this.paths;
  }
}
