import { DataSource } from 'typeorm';

// This is needed if you want to run the server on multiple machines at the same time.
// The first server to start will create a lock table and all other servers will wait
// until the lock table is dropped again.
// example:
//  - server 1 starts
//  - server 1 creates lock table
//  - server 1 runs migrations
//  - server 1 drops lock table
//  - server 2 starts
//  - server 2 creates lock table but fails because it already exists
//  - server 2 waits 1 second
//  - server 2 tries to create lock table again
//  - server 2 creates lock table
//  - server 2 runs migrations (which are already done because server 1 did them), so nothing happens
//  - server 2 drops lock table

export const makeDatabaseMigration = async (dataSource: DataSource) => {
  // create database lock for migrations
  console.log('Running migrations');
  do {
    try {
      await dataSource.query('CREATE TABLE `_lock` (`id` int NOT NULL AUTO_INCREMENT, PRIMARY KEY (`id`))');
      break;
    } catch (err) {
      // lock table already exists. wait for release and try again.
      console.info('Database lock table (_lock) already exists. Waiting for release...');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    // eslint-disable-next-line no-constant-condition
  } while (true);

  // run migrations
  const migrations = await dataSource.runMigrations({ transaction: 'all' });

  // drop the lock table, thereby releasing other parallel executing applications
  await dataSource.query('DROP TABLE `_lock`');

  return migrations;
};
