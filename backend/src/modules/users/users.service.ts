import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import bcrypt from "bcryptjs";
import { User, UserDocument } from "./schemas/user.schema";
import { UserRole } from "../../common/enums";

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  findByEmail(email: string, withPassword = false) {
    const query = this.userModel.findOne({ email: email.toLowerCase().trim() });
    return withPassword ? query.select("+passwordHash").exec() : query.exec();
  }

  findById(id: string) {
    return this.userModel.findById(id).exec();
  }

  async create(input: {
    email: string;
    password: string;
    name: string;
    role?: UserRole;
  }) {
    const passwordHash = await bcrypt.hash(
      input.password,
      Number(process.env.BCRYPT_ROUNDS ?? 12),
    );
    return this.userModel.create({
      email: input.email.toLowerCase().trim(),
      passwordHash,
      name: input.name,
      role: input.role ?? UserRole.Admin,
      active: true,
    });
  }

  async ensureAdmin() {
    const email = (process.env.ADMIN_EMAIL ?? "admin@nitinsonawanephotography.com")
      .toLowerCase()
      .trim();
    const existing = await this.userModel.findOne({ email }).exec();
    if (existing) return existing;
    const password = process.env.ADMIN_PASSWORD ?? "Studio!2026";
    return this.create({
      email,
      password,
      name: process.env.ADMIN_NAME ?? "Studio Admin",
      role: UserRole.Admin,
    });
  }

  async verifyPassword(user: UserDocument, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash ?? "");
  }

  async touchLogin(id: string) {
    await this.userModel.updateOne({ _id: id }, { lastLoginAt: new Date() }).exec();
  }

  async setPasswordReset(id: string, tokenHash: string, expiresAt: Date) {
    await this.userModel
      .updateOne(
        { _id: id },
        {
          $set: {
            passwordResetTokenHash: tokenHash,
            passwordResetExpiresAt: expiresAt,
          },
        },
      )
      .exec();
  }

  async resetPasswordWithToken(tokenHash: string, password: string) {
    const user = await this.userModel
      .findOne({
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
        active: true,
      })
      .exec();
    if (!user) return null;
    user.passwordHash = await bcrypt.hash(
      password,
      Number(process.env.BCRYPT_ROUNDS ?? 12),
    );
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await user.save();
    return user;
  }

  async requireById(id: string) {
    const user = await this.findById(id);
    if (!user || !user.active) throw new NotFoundException("User not found");
    return user;
  }

  toSafe(user: UserDocument) {
    return {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      lastLoginAt: user.lastLoginAt ?? null,
    };
  }
}
