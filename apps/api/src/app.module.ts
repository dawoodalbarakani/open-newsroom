import { Module } from "@nestjs/common";
import { ArticlesModule } from "./articles/articles.module";
import { AuthModule } from "./auth/auth.module";
import { DatabaseModule } from "./db/database.module";
import { HealthController } from "./health.controller";
import { OrganizationsModule } from "./organizations/organizations.module";
import { MediaModule } from "./media/media.module";

@Module({ imports: [DatabaseModule, AuthModule, OrganizationsModule, ArticlesModule, MediaModule], controllers: [HealthController] })
export class AppModule {}
