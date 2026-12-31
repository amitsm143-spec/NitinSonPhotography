import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";
import { Public } from "../../common/decorators/public.decorator";
import { CurrentUser, AuthUser } from "../../common/decorators/current-user.decorator";
import { RateLimitService } from "../../common/services/rate-limit.service";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly limiter: RateLimitService,
  ) {}

  @Public()
  @Post("login")
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const key = `login:${req.ip}:${dto.email.toLowerCase()}`;
    if (!this.limiter.hit(key, 8, 15 * 60 * 1000)) {
      throw new HttpException("Too many attempts. Try again in a few minutes.", 429);
    }
    const user = await this.auth.login(dto.email, dto.password, res);
    this.limiter.reset(key);
    return user;
  }

  @Public()
  @Post("forgot-password")
  @HttpCode(200)
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
    const key = `forgot:${req.ip}:${dto.email.toLowerCase()}`;
    if (!this.limiter.hit(key, 5, 15 * 60 * 1000)) {
      throw new HttpException("Too many attempts. Try again in a few minutes.", 429);
    }
    return this.auth.requestPasswordReset(dto.email);
  }

  @Public()
  @Post("reset-password")
  @HttpCode(200)
  async resetPassword(@Body() dto: ResetPasswordDto, @Req() req: Request) {
    const key = `reset:${req.ip}`;
    if (!this.limiter.hit(key, 10, 15 * 60 * 1000)) {
      throw new HttpException("Too many attempts. Try again in a few minutes.", 429);
    }
    return this.auth.resetPassword(dto.token, dto.password);
  }

  @Public()
  @Post("refresh")
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.auth.refresh(req, res);
  }

  @Public()
  @Post("logout")
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    this.auth.clearCookies(res);
    return { ok: true };
  }

  @ApiCookieAuth("ns_access")
  @Get("me")
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}
