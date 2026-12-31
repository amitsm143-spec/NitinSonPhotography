import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { map, Observable } from "rxjs";

/**
 * Wraps successful responses as `{ data: ... }` so public and admin clients
 * share one predictable envelope. Errors are shaped by HttpExceptionFilter.
 */
@Injectable()
export class WrapInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const response = context.switchToHttp().getResponse();
    return next.handle().pipe(
      map((payload) => {
        if (response.headersSent) return payload;
        if (payload && typeof payload === "object" && "__raw" in payload) {
          return payload;
        }
        return { data: payload ?? null };
      }),
    );
  }
}
