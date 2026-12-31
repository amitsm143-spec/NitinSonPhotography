import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AutoReply, AutoReplyDocument } from "./schemas/auto-reply.schema";
import { CreateAutoReplyDto } from "./dto/create-auto-reply.dto";
import { UpdateAutoReplyDto } from "./dto/update-auto-reply.dto";
import { sanitizeRichText } from "../../common/utils/html";

@Injectable()
export class AutoRepliesService {
  constructor(
    @InjectModel(AutoReply.name) private readonly model: Model<AutoReplyDocument>,
  ) {}

  async list() {
    return this.model.find().sort({ createdAt: -1 }).lean().exec();
  }

  async byId(id: string) {
    const reply = await this.model.findById(id).lean().exec();
    if (!reply) throw new NotFoundException("Template not found");
    return reply;
  }

  async findForType(type: string) {
    const specific = await this.model
      .findOne({ inquiryType: type, active: true })
      .sort({ updatedAt: -1 })
      .lean()
      .exec();
    if (specific) return specific;
    return this.model.findOne({ inquiryType: "all", active: true }).lean().exec();
  }

  async create(dto: CreateAutoReplyDto) {
    return this.model.create({
      name: dto.name.trim(),
      inquiryType: dto.inquiryType ?? "all",
      subject: dto.subject,
      bodyHtml: sanitizeRichText(dto.bodyHtml),
      active: dto.active ?? true,
    });
  }

  async update(id: string, dto: UpdateAutoReplyDto) {
    const reply = await this.model.findById(id).exec();
    if (!reply) throw new NotFoundException("Template not found");
    if (dto.name !== undefined) reply.name = dto.name.trim();
    if (dto.inquiryType !== undefined) reply.inquiryType = dto.inquiryType;
    if (dto.subject !== undefined) reply.subject = dto.subject;
    if (dto.bodyHtml !== undefined) reply.bodyHtml = sanitizeRichText(dto.bodyHtml);
    if (dto.active !== undefined) reply.active = dto.active;
    await reply.save();
    return reply;
  }

  async remove(id: string) {
    const reply = await this.model.findById(id).exec();
    if (!reply) throw new NotFoundException("Template not found");
    await reply.deleteOne();
    return { ok: true };
  }
}
