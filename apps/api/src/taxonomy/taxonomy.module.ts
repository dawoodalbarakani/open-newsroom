import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { OrganizationAccessGuard } from "../tenancy/organization-access";
import { TaxonomyController } from "./taxonomy.controller";

@Module({ imports: [AuthModule], controllers: [TaxonomyController], providers: [OrganizationAccessGuard] })
export class TaxonomyModule {}
