import { AccessRole } from '../interfaces/user';
import { useUserStore } from '../store/user';

export const useRequiredUserRole = () => {
  const user = useUserStore(s => s.user);
  const checkRole = (roles: AccessRole[]) => {
    if (!user) {
      return false;
    }
    return user.roles.some(role => roles.includes(role));
  };

  return checkRole;
};
