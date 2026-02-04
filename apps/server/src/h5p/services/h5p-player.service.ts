import * as H5P from '@lumieducation/h5p-server';
import { Injectable, OnModuleInit } from '@nestjs/common';

import { H5PConfigService } from './h5p-config.service';
import { H5PEditorService } from './h5p-editor.service';
import { H5PPermissionService } from './h5p-permission.service';
import { H5PUrlGeneratorService } from './h5p-url-generator.service';

@Injectable()
export class H5PPlayerService implements OnModuleInit {
  private player: H5P.H5PPlayer;

  constructor(
    private configService: H5PConfigService,
    private urlGeneratorService: H5PUrlGeneratorService,
    private permissionService: H5PPermissionService,
    private editorService: H5PEditorService,
  ) {}

  async onModuleInit(): Promise<void> {
    // Initialize the player with local file storage
    this.player = new H5P.H5PPlayer(
      this.editorService.getEditor().libraryStorage,
      this.editorService.getEditor().contentStorage,
      this.configService.getConfig(),
      undefined, // No translation callback needed for player
      this.urlGeneratorService.getGenerator(),
      undefined, // No integration data
      {
        // @ts-expect-error its the correct type, but the lib is not typed correctly
        permissionSystem: this.permissionService,
      },
      undefined, // No user state storage for now
    );

    // Set renderer to return raw data
    this.player.setRenderer(model => model);
  }

  getPlayer(): H5P.H5PPlayer {
    if (!this.player) {
      throw new Error('H5P Player not initialized');
    }
    return this.player;
  }
}
