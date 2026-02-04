import { DataSource } from 'typeorm';

import { makeDatabaseMigration } from './makeDatabaseMigration';

describe('makeDatabaseMigration', () => {
  it('should create a lock table', async () => {
    const dataSource = new DataSource({
      type: 'mysql',
    });

    // first machine creates a lock
    jest.spyOn(dataSource, 'query').mockImplementationOnce(() => Promise.resolve());
    // second machine throws an error because of lock
    jest.spyOn(dataSource, 'query').mockImplementationOnce(() => {
      throw new Error();
    });

    // first machine runs migrations
    jest.spyOn(dataSource, 'runMigrations').mockImplementationOnce(() => Promise.resolve([]));
    // first machine deletes lock
    jest.spyOn(dataSource, 'query').mockImplementationOnce(() => Promise.resolve());

    // second machine creates a lock
    jest.spyOn(dataSource, 'query').mockImplementationOnce(() => Promise.resolve());
    // second machine runs migrations (but are now already done)
    jest.spyOn(dataSource, 'runMigrations').mockImplementationOnce(() => Promise.resolve([]));
    // second machine deletes lock
    jest.spyOn(dataSource, 'query').mockImplementationOnce(() => Promise.resolve());

    const consoleSpy = jest.spyOn(console, 'info');

    await Promise.all([makeDatabaseMigration(dataSource), makeDatabaseMigration(dataSource)]);
    expect(consoleSpy).toBeCalledTimes(1);
  });
});
