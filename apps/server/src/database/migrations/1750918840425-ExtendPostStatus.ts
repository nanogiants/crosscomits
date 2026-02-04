import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExtendPostStatus1750918840425 implements MigrationInterface {
  name = 'ExtendPostStatus1750918840425';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`post\` CHANGE \`status\` \`status\` enum ('draft', 'pending_moderation', 'published', 'rejected') NOT NULL DEFAULT 'draft'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`post\` CHANGE \`status\` \`status\` enum ('draft', 'pending_moderation', 'published') NOT NULL DEFAULT 'draft'`,
    );
  }
}
