import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { AutoRepliesService } from "./auto-replies.service";
import { CreateAutoReplyDto } from "./dto/create-auto-reply.dto";
import { UpdateAutoReplyDto } from "./dto/update-auto-reply.dto";

@ApiTags("auto-replies")
@ApiCookieAuth("ns_access")
@Controller("admin/auto-replies")
export class AutoRepliesController {
  constructor(private readonly replies: AutoRepliesService) {}

  @Get()
  list() {
    return this.replies.list();
  }

  @Post()
  create(@Body() dto: CreateAutoReplyDto) {
    return this.replies.create(dto);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateAutoReplyDto) {
    return this.replies.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.replies.remove(id);
  }
}
