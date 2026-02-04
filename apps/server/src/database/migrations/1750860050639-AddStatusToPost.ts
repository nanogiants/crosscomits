import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStatusToPost1750860050639 implements MigrationInterface {
  name = 'AddStatusToPost1750860050639';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`post\` ADD \`status\` enum ('draft', 'pending_moderation', 'published') NOT NULL DEFAULT 'draft'`,
    );
    await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`description\` \`description\` mediumtext NOT NULL`);
    await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`phone\` \`phone\` varchar(255) NOT NULL`);
    await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`emailPublic\` \`emailPublic\` tinyint NOT NULL`);
    await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`job\` \`job\` varchar(255) NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`job\` \`job\` varchar(255) NULL`);
    await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`emailPublic\` \`emailPublic\` tinyint NOT NULL DEFAULT '1'`);
    await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`phone\` \`phone\` varchar(255) NULL`);
    await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`description\` \`description\` mediumtext NULL`);
    await queryRunner.query(`ALTER TABLE \`post\` DROP COLUMN \`status\``);
  }
}
