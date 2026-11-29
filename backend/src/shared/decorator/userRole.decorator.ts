import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../enums/users-role.enum';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: UserRole[]) => {
  if (roles.length === 0) {
    throw new Error('At least one role must be provided');
  }

  return SetMetadata(ROLES_KEY, roles);
};
