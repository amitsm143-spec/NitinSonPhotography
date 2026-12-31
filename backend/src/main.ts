import "reflect-metadata";
import "dotenv/config";
import { Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { json, urlencoded } from "express";
import { mkdirSync } from "fs";
import { resolve } from "path";
import { AppModule } from "./app.module";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";
import { WrapInterceptor } from "./common/interceptors/wrap.interceptor";

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const logger = new Logger("Bootstrap");

  const uploadRoot = resolve(process.cwd(), process.env.UPLOAD_DIR ?? "./storage/uploads");
  mkdirSync(uploadRoot, { recursive: true });
  mkdirSync(resolve(uploadRoot, "originals"), { recursive: true });
  mkdirSync(resolve(uploadRoot, "photos"), { recursive: true });
  mkdirSync(resolve(uploadRoot, "temp"), { recursive: true });

  app.setGlobalPrefix("api");

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      contentSecurityPolicy: false,
    }),
  );
  app.use(cookieParser());
  app.use(json({ limit: "2mb" }));
  app.use(urlencoded({ extended: true, limit: "2mb" }));

  // Lightweight CSRF defence: reject cross-site mutations from unknown origins.
  const allowedOrigins = new Set(
    [
      process.env.SITE_URL,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ]
      .filter(Boolean)
      .map((origin) => origin!.replace(/\/$/, "")),
  );
  app.use((req: any, res: any, next: () => void) => {
    if (!MUTATING.has(req.method)) return next();
    const origin = req.headers.origin as string | undefined;
    if (!origin || allowedOrigins.has(origin.replace(/\/$/, ""))) return next();
    logger.warn(`Blocked cross-origin ${req.method} from ${origin}`);
    return res.status(403).json({ statusCode: 403, message: "Origin not allowed" });
  });

  app.enableCors({
    origin: [...allowedOrigins],
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidUnknownValues: false,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new WrapInterceptor());

  const config = new DocumentBuilder()
    .setTitle("Nitin Sonawane Photography API")
    .setDescription(
      "Public archive endpoints and the protected studio administration API.",
    )
    .setVersion("1.0.0")
    .addCookieAuth("ns_access", { type: "apiKey", in: "cookie" })
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port, "0.0.0.0");
  logger.log(`API listening on http://localhost:${port}/api`);
  logger.log(`Swagger docs at http://localhost:${port}/api/docs`);
  logger.log(`Uploads root: ${uploadRoot}`);
}

void bootstrap();
