import { Role } from '../../common/enums/role.enum';

export interface AuthenticatedUser {
  userId: string;
  sub: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role; // SUPER_ADMIN | CLUB_ADMIN | COACH | ...
  clubId: string | null; // null for SUPER_ADMIN, set for club-scoped roles
}
