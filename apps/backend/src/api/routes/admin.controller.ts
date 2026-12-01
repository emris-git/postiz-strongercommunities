import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { GetUserFromRequest } from '@gitroom/nestjs-libraries/user/user.from.request';
import { User } from '@prisma/client';
import { ApiTags } from '@nestjs/swagger';
import { ErrorsService } from '@gitroom/nestjs-libraries/database/prisma/errors/errors.service';
import { AdminStatsService } from '@gitroom/nestjs-libraries/database/prisma/admin-stats/admin-stats.service';
import dayjs from 'dayjs';
import { RegistrationInvitesService } from '@gitroom/nestjs-libraries/database/prisma/registration-invites/registration.invites.service';
import { RegistrationInviteDto } from '@gitroom/nestjs-libraries/dtos/registration-invites/registration.invite.dto';

@ApiTags('Admin')
@Controller('/admin')
export class AdminController {
  constructor(
    private _errorsService: ErrorsService,
    private _adminStatsService: AdminStatsService,
    private _registrationInvitesService: RegistrationInvitesService
  ) {}

  private assertSuperAdmin(user: User) {
    if (!user?.isSuperAdmin) {
      throw new HttpException('Unauthorized', 400);
    }
  }

  @Get('/errors')
  async listErrors(
    @GetUserFromRequest() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('platform') platform?: string,
    @Query('email') email?: string,
    @Query('unknownFirst') unknownFirst?: string
  ) {
    this.assertSuperAdmin(user);
    return this._errorsService.listErrors({
      page: page ? parseInt(page, 10) : 0,
      limit: limit ? parseInt(limit, 10) : 20,
      platform: platform || undefined,
      email: email || undefined,
      unknownFirst: unknownFirst === 'true' || unknownFirst === '1',
    });
  }

  @Get('/errors/platforms')
  async listPlatforms(@GetUserFromRequest() user: User) {
    this.assertSuperAdmin(user);
    return this._errorsService.listPlatforms();
  }

  @Get('/stats')
  async getStats(
    @GetUserFromRequest() user: User,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('unknownOnly') unknownOnly?: string
  ) {
    this.assertSuperAdmin(user);

    const fromDate = from ? dayjs(from) : dayjs().subtract(30, 'day');
    const toDate = to ? dayjs(to) : dayjs();

    return this._adminStatsService.getStats({
      from: fromDate.startOf('day').toDate(),
      to: toDate.endOf('day').toDate(),
      unknownOnly: unknownOnly === 'true' || unknownOnly === '1',
    });
  }

  // One-time sign-up links (RegistrationInvitesService): each one lets one
  // person register their own organization while DISABLE_REGISTRATION=true
  @Get('/invites')
  async listInvites(@GetUserFromRequest() user: User) {
    this.assertSuperAdmin(user);
    return this._registrationInvitesService.getInvites();
  }

  // The response holds the token: the only time it can be read
  @Post('/invites')
  async createInvite(
    @GetUserFromRequest() user: User,
    @Body() body: RegistrationInviteDto
  ) {
    this.assertSuperAdmin(user);
    return this._registrationInvitesService.createInvite(user.id, body);
  }

  @Delete('/invites/:id')
  async revokeInvite(
    @GetUserFromRequest() user: User,
    @Param('id') id: string
  ) {
    this.assertSuperAdmin(user);
    if (!(await this._registrationInvitesService.revokeInvite(id))) {
      throw new HttpException('Invite not found or already used', 400);
    }
    return { revoked: true };
  }
}
