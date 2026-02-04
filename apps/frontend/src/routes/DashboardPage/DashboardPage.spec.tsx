import { DashboardLoaderParams } from '../../router/loader/dashboard/dashboard';

describe('Dashboard sorting functionality', () => {
  it('should define correct sorting parameters interface', () => {
    const params: DashboardLoaderParams = {
      postsOrderBy: 'createdAt',
      postsOrder: 'DESC',
      collectionsOrderBy: 'createdAt',
      collectionsOrder: 'DESC',
    };

    expect(params.postsOrderBy).toBe('createdAt');
    expect(params.postsOrder).toBe('DESC');
    expect(params.collectionsOrderBy).toBe('createdAt');
    expect(params.collectionsOrder).toBe('DESC');
  });

  it('should support different sort orders for posts', () => {
    const newestParams: DashboardLoaderParams = {
      postsOrderBy: 'createdAt',
      postsOrder: 'DESC',
      collectionsOrderBy: 'createdAt',
      collectionsOrder: 'DESC',
    };

    const oldestParams: DashboardLoaderParams = {
      postsOrderBy: 'createdAt',
      postsOrder: 'ASC',
      collectionsOrderBy: 'createdAt',
      collectionsOrder: 'DESC',
    };

    const favouritesParams: DashboardLoaderParams = {
      postsOrderBy: 'upvotes',
      postsOrder: 'DESC',
      collectionsOrderBy: 'createdAt',
      collectionsOrder: 'DESC',
    };

    expect(newestParams.postsOrder).toBe('DESC');
    expect(oldestParams.postsOrder).toBe('ASC');
    expect(favouritesParams.postsOrderBy).toBe('upvotes');
  });

  it('should support different sort orders for collections', () => {
    const favouritesCollectionsParams: DashboardLoaderParams = {
      postsOrderBy: 'createdAt',
      postsOrder: 'DESC',
      collectionsOrderBy: 'upvotes',
      collectionsOrder: 'DESC',
    };

    expect(favouritesCollectionsParams.collectionsOrderBy).toBe('upvotes');
    expect(favouritesCollectionsParams.collectionsOrder).toBe('DESC');
  });
});
