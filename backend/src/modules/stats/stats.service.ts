import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Category, CategoryDocument } from "../categories/schemas/category.schema";
import { Photo, PhotoDocument } from "../photos/schemas/photo.schema";
import { Video, VideoDocument } from "../videos/schemas/video.schema";
import { BtsPost, BtsPostDocument } from "../bts/schemas/bts-post.schema";
import { Inquiry, InquiryDocument } from "../inquiries/schemas/inquiry.schema";
import { MediaAsset, MediaAssetDocument } from "../media/schemas/media-asset.schema";
import { PhotoStatus, InquiryStatus } from "../../common/enums";
import { imageView } from "../media/media.view";

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Category.name) private readonly categories: Model<CategoryDocument>,
    @InjectModel(Photo.name) private readonly photos: Model<PhotoDocument>,
    @InjectModel(Video.name) private readonly videos: Model<VideoDocument>,
    @InjectModel(BtsPost.name) private readonly bts: Model<BtsPostDocument>,
    @InjectModel(Inquiry.name) private readonly inquiries: Model<InquiryDocument>,
    @InjectModel(MediaAsset.name) private readonly assets: Model<MediaAssetDocument>,
  ) {}

  async overview() {
    const [
      totalCategories,
      activeCategories,
      totalPhotos,
      publishedPhotos,
      featuredPhotos,
      placeholderPhotos,
      totalVideos,
      totalBts,
      totalInquiries,
      newInquiries,
      storage,
      recentInquiries,
      recentPhotos,
    ] = await Promise.all([
      this.categories.countDocuments(),
      this.categories.countDocuments({ active: true }),
      this.photos.countDocuments(),
      this.photos.countDocuments({ status: PhotoStatus.Published }),
      this.photos.countDocuments({ isFeatured: true }),
      this.photos.countDocuments({ isPlaceholder: true }),
      this.videos.countDocuments(),
      this.bts.countDocuments({ published: true }),
      this.inquiries.countDocuments(),
      this.inquiries.countDocuments({ status: InquiryStatus.New }),
      this.assets
        .aggregate([{ $group: { _id: null, bytes: { $sum: "$bytes" } } }])
        .exec(),
      this.inquiries.find().sort({ createdAt: -1 }).limit(8).lean().exec(),
      this.photos
        .find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate("asset")
        .populate("category")
        .lean()
        .exec(),
    ]);

    return {
      counts: {
        categories: totalCategories,
        activeCategories,
        photos: totalPhotos,
        publishedPhotos,
        featuredPhotos,
        placeholderPhotos,
        videos: totalVideos,
        bts: totalBts,
        inquiries: totalInquiries,
        newInquiries,
        storageBytes: storage[0]?.bytes ?? 0,
      },
      recentInquiries: recentInquiries.map((item: any) => ({
        id: String(item._id),
        name: item.name,
        email: item.email,
        type: item.type,
        status: item.status,
        createdAt: item.createdAt,
      })),
      recentPhotos: recentPhotos.map((item: any) => ({
        id: String(item._id),
        title: item.title,
        slug: item.slug,
        status: item.status,
        category: item.category
          ? { name: item.category.name, slug: item.category.slug }
          : null,
        thumb: imageView(item.asset, "thumb")?.thumbUrl ?? "",
      })),
    };
  }
}
