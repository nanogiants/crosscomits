export const accessRoles = ['mediator', 'moderator', 'admin'] as const;
export type AccessRole = (typeof accessRoles)[number];

export type JwtPayload = {
  sub: string;
  roles: AccessRole[];
};
