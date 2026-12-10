import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_project_acknowledgement" DROP CONSTRAINT "projects_project_acknowledgement_acknowledgement_logo_id_media_id_fk";
  
  ALTER TABLE "projects_project_participants" DROP CONSTRAINT "projects_project_participants_participant_name_id_team_members_id_fk";
  
  ALTER TABLE "projects_project_participants" DROP CONSTRAINT "projects_project_participants_participant_role_id_project_roles_id_fk";
  
  ALTER TABLE "_projects_v_version_project_acknowledgement" DROP CONSTRAINT "_projects_v_version_project_acknowledgement_acknowledgement_logo_id_media_id_fk";
  
  ALTER TABLE "_projects_v_version_project_participants" DROP CONSTRAINT "_projects_v_version_project_participants_participant_name_id_team_members_id_fk";
  
  ALTER TABLE "_projects_v_version_project_participants" DROP CONSTRAINT "_projects_v_version_project_participants_participant_role_id_project_roles_id_fk";
  
  ALTER TABLE "team_members_scientific_links" DROP CONSTRAINT "team_members_scientific_links_platform_id_scientific_platforms_id_fk";
  
  ALTER TABLE "projects_project_acknowledgement" ADD CONSTRAINT "projects_project_acknowledgement_acknowledgement_lo_ce557dca_fk" FOREIGN KEY ("acknowledgement_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_project_participants" ADD CONSTRAINT "projects_project_participants_participant_name_id_t_9432c22a_fk" FOREIGN KEY ("participant_name_id") REFERENCES "public"."team_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_project_participants" ADD CONSTRAINT "projects_project_participants_participant_role_id_p_aed5501b_fk" FOREIGN KEY ("participant_role_id") REFERENCES "public"."project_roles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_project_acknowledgement" ADD CONSTRAINT "_projects_v_version_project_acknowledgement_acknowl_f9e89a07_fk" FOREIGN KEY ("acknowledgement_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_project_participants" ADD CONSTRAINT "_projects_v_version_project_participants_participan_b3fb1f5f_fk" FOREIGN KEY ("participant_name_id") REFERENCES "public"."team_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_project_participants" ADD CONSTRAINT "_projects_v_version_project_participants_participan_e9debde0_fk" FOREIGN KEY ("participant_role_id") REFERENCES "public"."project_roles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_members_scientific_links" ADD CONSTRAINT "team_members_scientific_links_platform_id_scientifi_c66a4055_fk" FOREIGN KEY ("platform_id") REFERENCES "public"."scientific_platforms"("id") ON DELETE set null ON UPDATE no action;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_project_acknowledgement" DROP CONSTRAINT "projects_project_acknowledgement_acknowledgement_lo_ce557dca_fk";
  
  ALTER TABLE "projects_project_participants" DROP CONSTRAINT "projects_project_participants_participant_name_id_t_9432c22a_fk";
  
  ALTER TABLE "projects_project_participants" DROP CONSTRAINT "projects_project_participants_participant_role_id_p_aed5501b_fk";
  
  ALTER TABLE "_projects_v_version_project_acknowledgement" DROP CONSTRAINT "_projects_v_version_project_acknowledgement_acknowl_f9e89a07_fk";
  
  ALTER TABLE "_projects_v_version_project_participants" DROP CONSTRAINT "_projects_v_version_project_participants_participan_b3fb1f5f_fk";
  
  ALTER TABLE "_projects_v_version_project_participants" DROP CONSTRAINT "_projects_v_version_project_participants_participan_e9debde0_fk";
  
  ALTER TABLE "team_members_scientific_links" DROP CONSTRAINT "team_members_scientific_links_platform_id_scientifi_c66a4055_fk";
  
  ALTER TABLE "projects_project_acknowledgement" ADD CONSTRAINT "projects_project_acknowledgement_acknowledgement_logo_id_media_id_fk" FOREIGN KEY ("acknowledgement_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_project_participants" ADD CONSTRAINT "projects_project_participants_participant_name_id_team_members_id_fk" FOREIGN KEY ("participant_name_id") REFERENCES "public"."team_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_project_participants" ADD CONSTRAINT "projects_project_participants_participant_role_id_project_roles_id_fk" FOREIGN KEY ("participant_role_id") REFERENCES "public"."project_roles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_project_acknowledgement" ADD CONSTRAINT "_projects_v_version_project_acknowledgement_acknowledgement_logo_id_media_id_fk" FOREIGN KEY ("acknowledgement_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_project_participants" ADD CONSTRAINT "_projects_v_version_project_participants_participant_name_id_team_members_id_fk" FOREIGN KEY ("participant_name_id") REFERENCES "public"."team_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_project_participants" ADD CONSTRAINT "_projects_v_version_project_participants_participant_role_id_project_roles_id_fk" FOREIGN KEY ("participant_role_id") REFERENCES "public"."project_roles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_members_scientific_links" ADD CONSTRAINT "team_members_scientific_links_platform_id_scientific_platforms_id_fk" FOREIGN KEY ("platform_id") REFERENCES "public"."scientific_platforms"("id") ON DELETE set null ON UPDATE no action;`)
}
