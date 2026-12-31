import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { InquiriesService } from "./inquiries.service";
import { CreateInquiryDto } from "./dto/create-inquiry.dto";
import { UpdateInquiryDto } from "./dto/update-inquiry.dto";
import { Public } from "../../common/decorators/public.decorator";
import { RateLimitService } from "../../common/services/rate-limit.service";

@ApiTags("inquiries")
@Controller()
export class InquiriesController {
  constructor(
    private readonly inquiries: InquiriesService,
    private readonly limiter: RateLimitService,
  ) {}

  @Public()
  @Post("inquiries")
  @HttpCode(201)
  async create(@Body() dto: CreateInquiryDto, @Req() req: Request) {
    if (!dto.consent && dto.consent !== undefined) {
      throw new BadRequestException("Please accept the privacy note to continue.");
    }
    const key = `inquiry:${req.ip}`;
    if (!this.limiter.hit(key, 5, 15 * 60 * 1000)) {
      throw new HttpException("Too many enquiries. Please try again shortly.", 429);
    }
    return this.inquiries.create(dto, {
      ip: req.ip ?? "",
      userAgent: req.headers["user-agent"] ?? "",
    });
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/inquiries")
  list(@Query() query: Record<string, string | undefined>) {
    return this.inquiries.listAdmin(query);
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/inquiries/export")
  async export(@Res() res: Response) {
    const csv = await this.inquiries.exportCsv();
    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="inquiries-${stamp}.csv"`,
    );
    res.send("\uFEFF" + csv);
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/inquiries/:id")
  update(@Param("id") id: string, @Body() dto: UpdateInquiryDto) {
    return this.inquiries.update(id, dto);
  }

  @ApiCookieAuth("ns_access")
  @Delete("admin/inquiries/:id")
  remove(@Param("id") id: string) {
    return this.inquiries.remove(id);
  }
}
