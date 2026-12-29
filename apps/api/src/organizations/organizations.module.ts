import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { OrganizationAccessGuard } from "../tenancy/organization-access";
import { OrganizationsController } from "./organizations.controller";

@Module({ imports: [AuthModule], controllers: [OrganizationsController], providers: [OrganizationAccessGuard] })
export class OrganizationsModule {}
