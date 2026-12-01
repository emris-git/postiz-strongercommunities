// Prisma access for the RegistrationInvite model (schema.prisma): one-time
// sign-up links. Used only by registration.invites.service.ts. Reads never
// return tokenHash, and writes select only what the caller needs.
import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class RegistrationInvitesRepository {
  constructor(private _invites: PrismaRepository<'registrationInvite'>) {}

  // Conditions an invite must meet to be used for a sign-up right now
  private usable(tokenHash: string) {
    return {
      tokenHash,
      usedAt: null,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    };
  }

  // All invites, newest first, for the admin list
  getInvites() {
    return this._invites.model.registrationInvite.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        note: true,
        expiresAt: true,
        usedAt: true,
        revokedAt: true,
        createdAt: true,
        createdBy: { select: { email: true } },
        usedBy: { select: { email: true } },
      },
    });
  }

  createInvite(data: {
    tokenHash: string;
    note?: string;
    expiresAt: Date;
    createdById: string;
  }) {
    return this._invites.model.registrationInvite.create({
      data,
      select: { id: true, note: true, expiresAt: true, createdAt: true },
    });
  }

  // Revokes an invite that was not used yet; returns how many rows changed (0 or 1)
  revokeInvite(id: string) {
    return this._invites.model.registrationInvite.updateMany({
      where: { id, usedAt: null, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  // Whether the invite can be used, without using it (for the sign-up page)
  findUsableInvite(tokenHash: string) {
    return this._invites.model.registrationInvite.findFirst({
      where: this.usable(tokenHash),
      select: { id: true },
    });
  }

  // Marks the invite used in one conditional update, so two sign-ups racing
  // with the same link can't both get it; returns how many rows changed
  claimInvite(tokenHash: string) {
    return this._invites.model.registrationInvite.updateMany({
      where: this.usable(tokenHash),
      data: { usedAt: new Date() },
    });
  }

  // Gives a claimed invite back when the sign-up that claimed it failed
  releaseInvite(tokenHash: string) {
    return this._invites.model.registrationInvite.updateMany({
      where: { tokenHash, usedById: null },
      data: { usedAt: null },
    });
  }

  // Records which account the invite created
  setInviteUser(tokenHash: string, userId: string) {
    return this._invites.model.registrationInvite.updateMany({
      where: { tokenHash },
      data: { usedById: userId },
    });
  }
}
