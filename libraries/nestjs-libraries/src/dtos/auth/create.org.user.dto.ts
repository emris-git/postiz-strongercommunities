import {
  IsDefined,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Provider } from '@prisma/client';

export class CreateOrgUserDto {
  @IsString()
  @MinLength(3)
  @MaxLength(64)
  @IsDefined()
  @ValidateIf((o) => !o.providerToken)
  password: string;

  @IsString()
  @IsDefined()
  provider: Provider;

  @IsString()
  @IsDefined()
  @ValidateIf((o) => !o.password)
  providerToken: string;

  @IsEmail()
  @IsDefined()
  @ValidateIf((o) => !o.providerToken)
  email: string;

  @IsString()
  @IsDefined()
  @MinLength(3)
  @MaxLength(128)
  company: string;

  datafast_visitor_id: string;

  // Token of a one-time sign-up link (/auth?invite=...), lets a person
  // register while DISABLE_REGISTRATION=true (RegistrationInvitesService)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  invite?: string;

  // Click ids of attribution tools (LeadJourney, ...) by the URL parameter
  // the app kept them from, checked by AttributionService
  attribution?: Record<string, string>;
}
