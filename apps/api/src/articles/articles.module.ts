import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { OrganizationAccessGuard } from "../tenancy/organization-access";
import { ArticlesController } from "./articles.controller";

@Module({ imports: [AuthModule], controllers: [ArticlesController], providers: [OrganizationAccessGuard] })
export class ArticlesModule {}
