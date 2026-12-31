import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { BioProfile, BioProfileDocument } from "./schemas/bio-profile.schema";
import { UpdateBioDto } from "./dto/update-bio.dto";
import { imageView } from "../media/media.view";
import { sanitizeRichText } from "../../common/utils/html";

@Injectable()
export class BioService {
  constructor(
    @InjectModel(BioProfile.name) private readonly model: Model<BioProfileDocument>,
  ) {}

  async getOrCreate(): Promise<BioProfileDocument> {
    const existing = await this.model.findOne({ key: "bio" }).exec();
    if (existing) return existing;
    return this.model.create({
      key: "bio",
      headline: "Thirty-five years of looking closely.",
      intro: "",
      narrative: "",
      quote: "",
      socialCauses: [],
      timeline: [],
      exhibitions: [],
      press: [],
      awards: [],
      publishedWorks: [],
      isPlaceholder: true,
    });
  }

  async view() {
    const bio = await this.model
      .findOne({ key: "bio" })
      .populate("portraitAsset")
      .lean()
      .exec();
    const source: any = bio ?? (await this.getOrCreate()).toObject();
    return {
      headline: source.headline ?? "",
      intro: source.intro ?? "",
      narrative: source.narrative ?? "",
      quote: source.quote ?? "",
      approach: source.approach ?? "",
      socialCauses: source.socialCauses ?? [],
      timeline: source.timeline ?? [],
      exhibitions: source.exhibitions ?? [],
      press: source.press ?? [],
      awards: source.awards ?? [],
      publishedWorks: source.publishedWorks ?? [],
      isPlaceholder: Boolean(source.isPlaceholder),
      portrait: imageView(source.portraitAsset, "display"),
      updatedAt: source.updatedAt,
    };
  }

  async update(dto: UpdateBioDto) {
    const bio = await this.getOrCreate();
    if (dto.portraitAssetId !== undefined) {
      bio.portraitAsset = dto.portraitAssetId
        ? (new Types.ObjectId(dto.portraitAssetId) as any)
        : null;
    }
    if (dto.headline !== undefined) bio.headline = dto.headline;
    if (dto.intro !== undefined) bio.intro = dto.intro;
    if (dto.narrative !== undefined) bio.narrative = sanitizeRichText(dto.narrative);
    if (dto.quote !== undefined) bio.quote = dto.quote;
    if (dto.approach !== undefined) bio.approach = sanitizeRichText(dto.approach);
    if (dto.socialCauses !== undefined) bio.socialCauses = dto.socialCauses as any;
    if (dto.timeline !== undefined) bio.timeline = dto.timeline as any;
    if (dto.exhibitions !== undefined) bio.exhibitions = dto.exhibitions as any;
    if (dto.press !== undefined) bio.press = dto.press as any;
    if (dto.awards !== undefined) bio.awards = dto.awards as any;
    if (dto.publishedWorks !== undefined) bio.publishedWorks = dto.publishedWorks as any;
    if (dto.isPlaceholder !== undefined) bio.isPlaceholder = dto.isPlaceholder;
    await bio.save();
    return this.view();
  }
}
