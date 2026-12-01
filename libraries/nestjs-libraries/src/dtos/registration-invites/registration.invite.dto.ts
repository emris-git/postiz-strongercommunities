// Body of POST /admin/invites (apps/backend/src/api/routes/admin.controller.ts):
// what a super admin fills in when creating a one-time sign-up link.
// Handled by RegistrationInvitesService.
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class RegistrationInviteDto {
  // Who the link is for, so admins can tell invites apart (e.g. a creator's name)
  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;

  // Days until the link stops working, 30 when not given
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  expiresInDays?: number;
}
