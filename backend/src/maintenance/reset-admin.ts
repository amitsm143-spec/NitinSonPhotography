import "reflect-metadata";
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { UserSchema } from "../modules/users/schemas/user.schema";

/**
 * Resets (or creates) the studio administrator account.
 *
 * Usage:
 *   $env:ADMIN_PASSWORD = "NewStrongPassword"
 *   npm run reset-admin -- admin@example.com
 *
 * The password can also be passed as a second argument, but environment
 * variables avoid shell quoting problems with characters such as `!`.
 * When both are omitted the ADMIN_EMAIL / ADMIN_PASSWORD values from the
 * backend .env file are used.
 */
async function main() {
  const email = (
    process.argv[2] ??
    process.env.ADMIN_EMAIL ??
    "admin@nitinsonawanephotography.com"
  )
    .trim()
    .toLowerCase();
  const password = process.argv[3] ?? process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? "Nitin Sonawane";

  if (!password || password.length < 8) {
    console.error(
      "\nA password of at least 8 characters is required.\n" +
        'Usage: npm run reset-admin -- admin@example.com "NewStrongPassword"\n',
    );
    process.exit(1);
  }

  const uri =
    process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/nitin_sonawane_photography";
  console.log(`Connecting to ${uri}`);
  await mongoose.connect(uri);

  const User =
    (mongoose.models.User as mongoose.Model<any>) ??
    mongoose.model("User", UserSchema);

  const passwordHash = await bcrypt.hash(
    password,
    Number(process.env.BCRYPT_ROUNDS ?? 12),
  );

  await User.updateOne(
    { email },
    {
      $set: {
        email,
        passwordHash,
        name,
        role: "admin",
        active: true,
      },
    },
    { upsert: true },
  );

  console.log(`\nAdministrator ready: ${email}`);
  console.log("Existing sessions remain valid until their tokens expire.\n");

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("\nCould not reset the administrator:", error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
