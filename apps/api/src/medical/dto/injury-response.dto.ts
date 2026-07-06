import { InjuryStatus } from '@prisma/client';

export class InjuryResponseDto {
  id: string;
  playerId: string;
  clubId: string;
  injuryType: string;
  description: string | null;
  injuryDate: Date;
  expectedReturnDate: Date | null;
  actualReturnDate: Date | null;
  status: InjuryStatus;
  medicalNotes: string | null;
  createdById: string;
  updatedById: string | null;
  createdAt: Date;
  updatedAt: Date;
}