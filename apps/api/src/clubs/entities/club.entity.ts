// apps/api/src/clubs/entities/club.entity.ts

export class ClubEntity {
  id: string;
  name: string;
  city: string | null;
  logoUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}