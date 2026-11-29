import { UserRole } from '../enums/users-role.enum';

export class JwtPayloadModel {
  uuid: string;
  email: string;
  role: UserRole;
  organizationId: number | null;

  constructor(model: JwtPayloadModel) {
    Object.assign(this, model);
  }
}
