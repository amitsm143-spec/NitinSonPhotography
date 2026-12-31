import "dotenv/config";
import bcrypt from "bcryptjs";
import { mkdir, readdir, rm } from "fs/promises";
import mongoose, { Types } from "mongoose";
import { join, resolve } from "path";
import { processImage } from "../../modules/media/image-pipeline";
import { CategorySchema } from "../../modules/categories/schemas/category.schema";
import { PhotoSchema } from "../../modules/photos/schemas/photo.schema";
import { MediaAssetSchema } from "../../modules/media/schemas/media-asset.schema";
import { VideoSchema } from "../../modules/videos/schemas/video.schema";
import { BtsPostSchema } from "../../modules/bts/schemas/bts-post.schema";
import { BioProfileSchema } from "../../modules/bio/schemas/bio-profile.schema";
import { InquirySchema } from "../../modules/inquiries/schemas/inquiry.schema";
import { AutoReplySchema } from "../../modules/auto-replies/schemas/auto-reply.schema";
import { SiteSettingsSchema } from "../../modules/settings/schemas/site-settings.schema";
import { UserSchema } from "../../modules/users/schemas/user.schema";
import {
  SEED_AUTO_REPLIES,
  SEED_BIO,
  SEED_BTS,
  SEED_CATEGORIES,
  SEED_INQUIRIES,
  SEED_PHOTOS,
  SEED_SETTINGS,
  SEED_VIDEOS,
} from "./seed-data";

const uploadRoot = resolve(process.cwd(), process.env.UPLOAD_DIR ?? "./storage/uploads");
const seedAssetsDir = resolve(process.cwd(), "seed-assets", "generated");

const model = (name: string, schema: mongoose.Schema) =>
  (mongoose.models[name] as mongoose.Model<any>) ??
  mongoose.model<any>(name, schema);

const CategoryModel = model("Category", CategorySchema);
const PhotoModel = model("Photo", PhotoSchema);
const AssetModel = model("MediaAsset", MediaAssetSchema);
const VideoModel = model("Video", VideoSchema);
const BtsModel = model("BtsPost", BtsPostSchema);
const BioModel = model("BioProfile", BioProfileSchema);
const InquiryModel = model("Inquiry", InquirySchema);
const AutoReplyModel = model("AutoReply", AutoReplySchema);
const SettingsModel = model("SiteSettings", SiteSettingsSchema);
const UserModel = model("User", UserSchema);

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function main() {
  if (process.env.NODE_ENV === "production" && !process.argv.includes("--force")) {
    console.error(
      "\nRefusing to seed in production. Re-run with `npm run seed -- --force` if you are certain.\n",
    );
    process.exit(1);
  }

  const uri =
    process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/nitin_sonawane_photography";
  console.log(`\nConnecting to ${uri}`);
  await mongoose.connect(uri);
  console.log(`Connected to database "${mongoose.connection.name}"\n`);

  console.log("Clearing prior seed data…");
  await Promise.all([
    CategoryModel.deleteMany({}),
    PhotoModel.deleteMany({}),
    AssetModel.deleteMany({}),
    VideoModel.deleteMany({}),
    BtsModel.deleteMany({}),
    BioModel.deleteMany({}),
    InquiryModel.deleteMany({}),
    AutoReplyModel.deleteMany({}),
    SettingsModel.deleteMany({}),
  ]);

  const files = (await readdir(seedAssetsDir)).filter((file) =>
    /\.(jpe?g|png|webp|tiff?)$/i.test(file),
  );
  if (files.length < 10) {
    throw new Error(
      `Expected demo images in ${seedAssetsDir}. Add at least 10 JPEG/PNG files and run again.`,
    );
  }
  const photoFiles = files
    .filter((file) => /^(p|l|s|h)\d/i.test(file))
    .sort();
  const coverFiles = files.filter((file) => /^c\d/i.test(file)).sort();

  if (photoFiles.length < SEED_PHOTOS.length) {
    throw new Error(
      `Only ${photoFiles.length} photo sources found; ${SEED_PHOTOS.length} are required.`,
    );
  }

  console.log("Resetting generated media…");
  await rm(join(uploadRoot, "public", "photos"), { recursive: true, force: true });
  await rm(join(uploadRoot, "originals"), { recursive: true, force: true });
  await mkdir(join(uploadRoot, "public", "photos"), { recursive: true });
  await mkdir(join(uploadRoot, "originals"), { recursive: true });

  console.log(`Processing ${SEED_PHOTOS.length} photographs (WebP + AVIF + LQIP)…`);
  const assets: any[] = [];
  for (let index = 0; index < SEED_PHOTOS.length; index += 1) {
    const blueprint = SEED_PHOTOS[index];
    const source = join(seedAssetsDir, photoFiles[index]);
    const processed = await processImage(source, {
      uploadRoot,
      kind: "photo",
      alt: blueprint.title,
      credit: "Demo placeholder image",
      isPlaceholder: true,
    });
    const asset = await AssetModel.create({
      filename: processed.filename,
      originalPath: processed.originalPath,
      mimeType: processed.mimeType,
      kind: "photo",
      width: processed.width,
      height: processed.height,
      aspect: processed.aspect,
      bytes: processed.bytes,
      variants: processed.variants,
      blurDataURL: processed.blurDataURL,
      dominantColor: processed.dominantColor,
      alt: processed.alt,
      credit: processed.credit,
      exif: processed.exif,
      isPlaceholder: true,
    });
    assets.push(asset);
    process.stdout.write(`  ${index + 1}/${SEED_PHOTOS.length} ${blueprint.title}\n`);
  }

  console.log(`\nProcessing ${Math.min(coverFiles.length, SEED_CATEGORIES.length)} gallery covers…`);
  const covers: any[] = [];
  for (let index = 0; index < SEED_CATEGORIES.length; index += 1) {
    const file = coverFiles[index] ?? photoFiles[index];
    const category = SEED_CATEGORIES[index];
    const processed = await processImage(join(seedAssetsDir, file), {
      uploadRoot,
      kind: "cover",
      alt: `${category.name} — gallery cover`,
      credit: "Demo placeholder image",
      isPlaceholder: true,
    });
    const asset = await AssetModel.create({
      filename: processed.filename,
      originalPath: processed.originalPath,
      mimeType: processed.mimeType,
      kind: "cover",
      width: processed.width,
      height: processed.height,
      aspect: processed.aspect,
      bytes: processed.bytes,
      variants: processed.variants,
      blurDataURL: processed.blurDataURL,
      dominantColor: processed.dominantColor,
      alt: processed.alt,
      credit: processed.credit,
      exif: processed.exif,
      isPlaceholder: true,
    });
    covers.push(asset);
  }

  console.log("\nCreating galleries…");
  const categories = [];
  for (let index = 0; index < SEED_CATEGORIES.length; index += 1) {
    const source = SEED_CATEGORIES[index];
    categories.push(
      await CategoryModel.create({
        ...source,
        coverAsset: covers[index]?._id ?? null,
        order: index,
        active: true,
        isPlaceholder: true,
      }),
    );
  }
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

  console.log("Creating photographs…");
  let featuredCount = 0;
  for (let index = 0; index < SEED_PHOTOS.length; index += 1) {
    const blueprint = SEED_PHOTOS[index];
    const asset = assets[index];
    const category = categoryBySlug.get(blueprint.category);
    if (!category) throw new Error(`Unknown category ${blueprint.category}`);
    const photo = await PhotoModel.create({
      title: blueprint.title,
      slug: blueprint.title
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/['’"]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),
      category: category._id,
      asset: asset._id,
      caption: blueprint.caption,
      story: blueprint.story,
      location: blueprint.location,
      year: blueprint.year,
      publishedMedium: blueprint.publishedMedium,
      publication: blueprint.publication,
      credits: "Demo placeholder — replace with verified credit",
      camera: blueprint.camera,
      takenAt: new Date(`${blueprint.year}-06-15T08:00:00.000Z`),
      printEdition: blueprint.print ?? { available: false, currency: "INR" },
      tags: blueprint.tags,
      isFeatured: Boolean(blueprint.featured),
      status: "published",
      order: index,
      isPlaceholder: true,
    });
    if (blueprint.featured) featuredCount += 1;
    asset.photo = photo._id;
    await asset.save();
  }

  const featuredForHero = SEED_PHOTOS.filter((photo) => photo.featured).length;
  console.log(`  ${SEED_PHOTOS.length} photographs, ${featuredForHero} featured`);

  console.log("Creating videos…");
  for (let index = 0; index < SEED_VIDEOS.length; index += 1) {
    const video = SEED_VIDEOS[index];
    await VideoModel.create({
      title: video.title,
      slug: video.slug,
      category: video.category,
      provider: video.provider,
      url: video.url,
      posterAsset: assets[video.posterIndex]?._id ?? null,
      description: video.description,
      duration: video.duration,
      order: index,
      published: true,
      isPlaceholder: true,
    });
  }

  console.log("Creating behind-the-scenes journals…");
  for (const entry of SEED_BTS) {
    await BtsModel.create({
      title: entry.title,
      slug: entry.slug,
      excerpt: entry.excerpt,
      coverAsset: assets[entry.coverIndex]?._id ?? null,
      content: entry.content,
      gallery: entry.galleryIndexes
        .map((index) => assets[index]?.variants?.full)
        .filter(Boolean),
      publishedAt: new Date(entry.publishedAt),
      tags: entry.tags,
      published: true,
      isPlaceholder: true,
    });
  }

  console.log("Creating bio…");
  await BioModel.create({
    key: "bio",
    portraitAsset: assets[3]?._id ?? null,
    ...SEED_BIO,
    isPlaceholder: true,
  });

  console.log("Creating site settings…");
  await SettingsModel.create(SEED_SETTINGS);

  console.log("Creating auto-reply templates…");
  for (const reply of SEED_AUTO_REPLIES) {
    await AutoReplyModel.create(reply);
  }

  console.log("Creating sample inquiries…");
  await InquiryModel.collection.insertMany(
    SEED_INQUIRIES.map((inquiry) => ({
      _id: new Types.ObjectId(),
      name: inquiry.name,
      organization: inquiry.organization,
      email: inquiry.email,
      phone: inquiry.phone,
      type: inquiry.type,
      timeline: inquiry.timeline,
      message: inquiry.message,
      status: inquiry.status,
      adminNotes: "",
      source: "seed",
      photoSlug: "",
      ipHash: "",
      userAgent: "seed",
      autoReplyStatus: "not-sent",
      createdAt: daysAgo(inquiry.daysAgo),
      updatedAt: daysAgo(inquiry.daysAgo),
    })),
  );

  console.log("Creating administrator…");
  const email = (process.env.ADMIN_EMAIL ?? "admin@nitinsonawanephotography.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "Studio!2026";
  const passwordHash = await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS ?? 12));
  await UserModel.updateOne(
    { email },
    {
      $set: {
        email,
        passwordHash,
        name: process.env.ADMIN_NAME ?? "Nitin Sonawane",
        role: "admin",
        active: true,
      },
    },
    { upsert: true },
  );

  const totalBytes = assets
    .concat(covers)
    .reduce((sum, asset) => sum + (asset.bytes ?? 0), 0);

  console.log("\nSeed complete.");
  console.log(`  Galleries      : ${categories.length}`);
  console.log(`  Photographs    : ${SEED_PHOTOS.length} (${featuredCount} featured)`);
  console.log(`  Videos         : ${SEED_VIDEOS.length}`);
  console.log(`  BTS journals   : ${SEED_BTS.length}`);
  console.log(`  Inquiries      : ${SEED_INQUIRIES.length}`);
  console.log(`  Media stored   : ${(totalBytes / 1024 / 1024).toFixed(1)} MB source`);
  console.log(`\n  Admin email    : ${email}`);
  console.log(`  Admin password : ${password}`);
  console.log("  Uploads root   : " + uploadRoot + "\n");

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("\nSeed failed:", error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
