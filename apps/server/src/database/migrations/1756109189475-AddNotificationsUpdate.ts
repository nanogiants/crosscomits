import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNotificationsUpdate1756109189475 implements MigrationInterface {
  name = 'AddNotificationsUpdate1756109189475';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // First, clean up any orphaned notifications that reference non-existent users
    try {
      await queryRunner.query(`
        DELETE FROM \`notification\`
        WHERE \`userId\` NOT IN (SELECT \`id\` FROM \`user\`)
      `);

      // Drop the existing foreign key constraint
      await queryRunner.query(`ALTER TABLE \`notification\` DROP FOREIGN KEY \`FK_notification_user\``);
      await queryRunner.query(`DROP INDEX \`IDX_notification_userId\` ON \`notification\``);
      await queryRunner.query(`DROP INDEX \`IDX_notification_isRead\` ON \`notification\``);

      // Modify the column type from varchar(36) to varchar(255)
      await queryRunner.query(`ALTER TABLE \`notification\` MODIFY COLUMN \`userId\` varchar(255) NOT NULL`);

      // Add the foreign key constraint back
      await queryRunner.query(
        `ALTER TABLE \`notification\` ADD CONSTRAINT \`FK_1ced25315eb974b73391fb1c81b\` FOREIGN KEY (\`userId\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
      );
    } catch (error) {
      console.error('Failed to clean up orphaned notifications:', error);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the current foreign key constraint
    await queryRunner.query(`ALTER TABLE \`notification\` DROP FOREIGN KEY \`FK_1ced25315eb974b73391fb1c81b\``);

    // Modify the column type back from varchar(255) to varchar(36)
    await queryRunner.query(`ALTER TABLE \`notification\` MODIFY COLUMN \`userId\` varchar(36) NOT NULL`);

    // Recreate the indexes and foreign key constraint
    await queryRunner.query(`CREATE INDEX \`IDX_notification_isRead\` ON \`notification\` (\`isRead\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_notification_userId\` ON \`notification\` (\`userId\`)`);
    await queryRunner.query(
      `ALTER TABLE \`notification\` ADD CONSTRAINT \`FK_notification_user\` FOREIGN KEY (\`userId\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
