import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "header_nav_items_sub_items" ADD COLUMN "enabled" boolean DEFAULT true;
  ALTER TABLE "header_nav_items" ADD COLUMN "enabled" boolean DEFAULT true;
  ALTER TABLE "footer_quick_links" ADD COLUMN "enabled" boolean DEFAULT true;
  ALTER TABLE "footer_bottom_links" ADD COLUMN "enabled" boolean DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "header_nav_items_sub_items" DROP COLUMN "enabled";
  ALTER TABLE "header_nav_items" DROP COLUMN "enabled";
  ALTER TABLE "footer_quick_links" DROP COLUMN "enabled";
  ALTER TABLE "footer_bottom_links" DROP COLUMN "enabled";`)
}
