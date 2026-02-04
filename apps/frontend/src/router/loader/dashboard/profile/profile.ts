import { User } from '../../../../interfaces/user';
import { apiService } from '../../../../services/api';

export interface DashboardProfileLoaderData {
  profile: User;
}

export const dashboardProfileLoader = async (): Promise<DashboardProfileLoaderData> => {
  const profile = await apiService.user.getSelf();

  return {
    profile,
  };
};
