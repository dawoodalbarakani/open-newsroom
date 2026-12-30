import { Module } from "@nestjs/common";
import { PublicNewsroomController } from "./public-newsroom.controller";

@Module({ controllers: [PublicNewsroomController] })
export class PublicNewsroomModule {}
