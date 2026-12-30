import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { OrganizationAccessGuard } from "../tenancy/organization-access";
import { MediaController } from "./media.controller";
import { MediaStorageService } from "./media-storage.service";

@Module({
  imports: [AuthModule],
  controllers: [MediaController],
  providers: [OrganizationAccessGuard, MediaStorageService],
})
export class MediaModule {}
