import { MigrationInterface, QueryRunner } from 'typeorm';

export class H5PPermissions1756109725316 implements MigrationInterface {
  name = 'H5PPermissions1756109725316';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`user\` ADD \`h5pIds\` text NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`h5pIds\``);
  }
}
