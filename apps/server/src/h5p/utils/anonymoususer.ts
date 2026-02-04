import { User } from '../../user/entities/user.entity';

export const getAnonymousH5PUser = () => {
  const anonymousUser = new User();
  anonymousUser.id = 'anonymous';
  anonymousUser.email = 'anonymous@anonymous.de';
  return anonymousUser;
};
