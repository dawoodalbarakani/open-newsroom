import { Module } from "@nestjs/common";
import { PublicNewsroomController } from "./public-newsroom.controller";
import { PublicSitemapController } from "./public-sitemap.controller";

@Module({ controllers: [PublicNewsroomController, PublicSitemapController] })
export class PublicNewsroomModule {}
