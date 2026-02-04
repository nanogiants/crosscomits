import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNotifications1750920000000 implements MigrationInterface {
  name = 'AddNotifications1750920000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`notification\` (
        \`id\` varchar(36) NOT NULL,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`userId\` varchar(36) NOT NULL,
        \`title\` varchar(255) NOT NULL,
        \`description\` text NULL,
        \`icon\` varchar(255) NOT NULL DEFAULT 'notification',
        \`type\` enum ('post_pending_moderation') NOT NULL,
        \`payload\` json NULL,
        \`isRead\` tinyint NOT NULL DEFAULT 0,
        PRIMARY KEY (\`id\`),
        INDEX \`IDX_notification_userId\` (\`userId\`),
        INDEX \`IDX_notification_isRead\` (\`isRead\`),
        CONSTRAINT \`FK_notification_user\` FOREIGN KEY (\`userId\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
      ) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`notification\``);
  }
}
