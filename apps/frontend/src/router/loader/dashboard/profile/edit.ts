import { User } from '../../../../interfaces/user';
import { apiService } from '../../../../services/api';

export interface DashboardEditProfileLoaderData {
  profile: User;
}

export const dashboardEditProfileLoader = async (): Promise<DashboardEditProfileLoaderData> => {
  const profile = await apiService.user.getSelf();

  return {
    profile,
  };
};
