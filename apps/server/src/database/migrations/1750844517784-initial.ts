import { MigrationInterface, QueryRunner } from 'typeorm';

export class Initial1750844517784 implements MigrationInterface {
  name = 'Initial1750844517784';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`invite_token\` (\`id\` varchar(36) NOT NULL, \`token\` varchar(36) NOT NULL, \`roles\` text NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`collection_post\` (\`id\` varchar(36) NOT NULL, \`order\` int NOT NULL, \`collectionId\` varchar(36) NULL, \`postId\` varchar(36) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`tag\` (\`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`id\` varchar(36) NOT NULL, \`name\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`post\` (\`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`id\` varchar(36) NOT NULL, \`title\` varchar(255) NOT NULL, \`subheader\` mediumtext NOT NULL, \`image\` varchar(255) NULL, \`publishedAt\` timestamp NULL, \`upvotes\` int NOT NULL, \`seenCount\` int NOT NULL, \`downloadable\` tinyint NOT NULL, \`type\` varchar(255) NOT NULL, \`content\` text NOT NULL, \`userId\` varchar(36) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`user\` (\`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`id\` varchar(36) NOT NULL, \`email\` varchar(255) NOT NULL, \`password\` varchar(255) NOT NULL, \`firstname\` varchar(255) NOT NULL, \`lastname\` varchar(255) NOT NULL, \`description\` mediumtext NULL, \`phone\` varchar(255) NULL, \`emailPublic\` tinyint NOT NULL DEFAULT 1, \`job\` varchar(255) NULL, \`img\` mediumtext NULL, \`roles\` text NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`collection\` (\`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`id\` varchar(36) NOT NULL, \`title\` varchar(255) NOT NULL, \`subheader\` mediumtext NOT NULL, \`image\` varchar(255) NULL, \`publishedAt\` timestamp NULL, \`upvotes\` int NOT NULL, \`seenCount\` int NOT NULL, \`downloadable\` tinyint NOT NULL, \`userId\` varchar(36) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`post_tags_tag\` (\`postId\` varchar(36) NOT NULL, \`tagId\` varchar(36) NOT NULL, INDEX \`IDX_b651178cc41334544a7a9601c4\` (\`postId\`), INDEX \`IDX_41e7626b9cc03c5c65812ae55e\` (\`tagId\`), PRIMARY KEY (\`postId\`, \`tagId\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`collection_post\` ADD CONSTRAINT \`FK_780fa70fa2b5df344ee1bc00bbe\` FOREIGN KEY (\`collectionId\`) REFERENCES \`collection\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`collection_post\` ADD CONSTRAINT \`FK_d1be2681a00518bd80fc7c86873\` FOREIGN KEY (\`postId\`) REFERENCES \`post\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`post\` ADD CONSTRAINT \`FK_5c1cf55c308037b5aca1038a131\` FOREIGN KEY (\`userId\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`collection\` ADD CONSTRAINT \`FK_ca25eb01f75a85272300f336029\` FOREIGN KEY (\`userId\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`post_tags_tag\` ADD CONSTRAINT \`FK_b651178cc41334544a7a9601c45\` FOREIGN KEY (\`postId\`) REFERENCES \`post\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE \`post_tags_tag\` ADD CONSTRAINT \`FK_41e7626b9cc03c5c65812ae55e8\` FOREIGN KEY (\`tagId\`) REFERENCES \`tag\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`post_tags_tag\` DROP FOREIGN KEY \`FK_41e7626b9cc03c5c65812ae55e8\``);
    await queryRunner.query(`ALTER TABLE \`post_tags_tag\` DROP FOREIGN KEY \`FK_b651178cc41334544a7a9601c45\``);
    await queryRunner.query(`ALTER TABLE \`collection\` DROP FOREIGN KEY \`FK_ca25eb01f75a85272300f336029\``);
    await queryRunner.query(`ALTER TABLE \`post\` DROP FOREIGN KEY \`FK_5c1cf55c308037b5aca1038a131\``);
    await queryRunner.query(`ALTER TABLE \`collection_post\` DROP FOREIGN KEY \`FK_d1be2681a00518bd80fc7c86873\``);
    await queryRunner.query(`ALTER TABLE \`collection_post\` DROP FOREIGN KEY \`FK_780fa70fa2b5df344ee1bc00bbe\``);
    await queryRunner.query(`DROP INDEX \`IDX_41e7626b9cc03c5c65812ae55e\` ON \`post_tags_tag\``);
    await queryRunner.query(`DROP INDEX \`IDX_b651178cc41334544a7a9601c4\` ON \`post_tags_tag\``);
    await queryRunner.query(`DROP TABLE \`post_tags_tag\``);
    await queryRunner.query(`DROP TABLE \`collection\``);
    await queryRunner.query(`DROP TABLE \`user\``);
    await queryRunner.query(`DROP TABLE \`post\``);
    await queryRunner.query(`DROP TABLE \`tag\``);
    await queryRunner.query(`DROP TABLE \`collection_post\``);
    await queryRunner.query(`DROP TABLE \`invite_token\``);
  }
}
