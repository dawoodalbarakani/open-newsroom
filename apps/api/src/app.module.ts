import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { DatabaseModule } from "./db/database.module";
import { HealthController } from "./health.controller";
import { OrganizationsModule } from "./organizations/organizations.module";

@Module({ imports: [DatabaseModule, AuthModule, OrganizationsModule], controllers: [HealthController] })
export class AppModule {}
