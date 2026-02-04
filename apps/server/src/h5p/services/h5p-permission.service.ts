import { ContentPermission, GeneralPermission, IPermissionSystem, UserDataPermission } from '@lumieducation/h5p-server';
import { Injectable } from '@nestjs/common';

import { User } from '../../user/entities/user.entity';

@Injectable()
export class H5PPermissionService implements IPermissionSystem<User> {
  async checkForUserData(actingUser: User, permission: UserDataPermission): Promise<boolean> {
    if (!actingUser) {
      return false;
    }

    if (actingUser.roles.includes('admin')) {
      return true;
    } else if (actingUser.roles.includes('mediator')) {
      switch (permission) {
        case UserDataPermission.DeleteFinished:
        case UserDataPermission.DeleteState:
        case UserDataPermission.EditFinished:
        case UserDataPermission.EditState:
        case UserDataPermission.ListStates:
        case UserDataPermission.ViewFinished:
        case UserDataPermission.ViewState:
          return true;
        default:
          return false;
      }
    } else {
      return false;
    }
  }

  async checkForContent(actingUser: User | undefined, permission: ContentPermission): Promise<boolean> {
    if (!actingUser) {
      switch (permission) {
        case ContentPermission.Download:
        case ContentPermission.View:
          return true;
        default:
          return false;
      }
    }
    if (actingUser.roles.includes('admin')) {
      return true;
    } else if (actingUser.roles.includes('mediator')) {
      switch (permission) {
        case ContentPermission.Create:
        case ContentPermission.Delete:
        case ContentPermission.Download:
        case ContentPermission.Edit:
        case ContentPermission.Embed:
        case ContentPermission.List:
        case ContentPermission.View:
          return true;
        default:
          return false;
      }
    } else {
      return false;
    }
  }

  async checkForTemporaryFile(user: User | undefined): Promise<boolean> {
    if (!user || !user.roles || user.roles.length === 0) {
      return false;
    }
    return true;
  }

  async checkForGeneralAction(actingUser: User | undefined, permission: GeneralPermission): Promise<boolean> {
    if (!actingUser) {
      return false;
    }

    if (actingUser.roles.includes('admin')) {
      switch (permission) {
        case GeneralPermission.InstallRecommended:
        case GeneralPermission.UpdateAndInstallLibraries:
        case GeneralPermission.CreateRestricted:
          return true;
        default:
          return false;
      }
    } else if (actingUser.roles.includes('mediator')) {
      switch (permission) {
        case GeneralPermission.InstallRecommended:
        case GeneralPermission.UpdateAndInstallLibraries:
        case GeneralPermission.CreateRestricted:
          return false;
        default:
          return false;
      }
    } else {
      // anonymous or completely unauthenticated
      return false;
    }
  }
}
