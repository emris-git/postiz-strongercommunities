// One-time sign-up links ("invites") that super admins create, list and revoke
// in the admin area (apps/backend/src/api/routes/admin.controller.ts). The
// backend AuthService uses an invite to allow a sign-up while
// DISABLE_REGISTRATION=true. Stores only SHA-256 hashes of the tokens
// (registration.invites.repository.ts); the plain token is returned once.
import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import dayjs from 'dayjs';
import { RegistrationInvitesRepository } from '@gitroom/nestjs-libraries/database/prisma/registration-invites/registration.invites.repository';
import { RegistrationInviteDto } from '@gitroom/nestjs-libraries/dtos/registration-invites/registration.invite.dto';
import { makeSecureId } from '@gitroom/nestjs-libraries/services/make.secure.id';

@Injectable()
export class RegistrationInvitesService {
  constructor(private _invitesRepository: RegistrationInvitesRepository) {}

  // Tokens are looked up by hash, so a leaked database does not leak usable links
  private hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  getInvites() {
    return this._invitesRepository.getInvites();
  }

  // Creates an invite and returns its token; it can't be read again later
  async createInvite(userId: string, body: RegistrationInviteDto) {
    const token = makeSecureId(40);
    const invite = await this._invitesRepository.createInvite({
      tokenHash: this.hash(token),
      note: body.note?.trim() || undefined,
      expiresAt: dayjs()
        .add(body.expiresInDays || 30, 'day')
        .toDate(),
      createdById: userId,
    });
    return { ...invite, token };
  }

  // Returns false when the invite does not exist or was already used/revoked
  async revokeInvite(id: string) {
    const { count } = await this._invitesRepository.revokeInvite(id);
    return count === 1;
  }

  async isUsable(token?: string) {
    if (!token) {
      return false;
    }
    return !!(await this._invitesRepository.findUsableInvite(this.hash(token)));
  }

  // Uses the invite up; true only for the one sign-up that got it
  async claimInvite(token?: string) {
    if (!token) {
      return false;
    }
    const { count } = await this._invitesRepository.claimInvite(
      this.hash(token)
    );
    return count === 1;
  }

  releaseInvite(token: string) {
    return this._invitesRepository.releaseInvite(this.hash(token));
  }

  setInviteUser(token: string, userId: string) {
    return this._invitesRepository.setInviteUser(this.hash(token), userId);
  }
}
