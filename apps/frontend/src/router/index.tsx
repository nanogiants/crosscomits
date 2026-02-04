import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';

import { SearchBar } from '../components/SearchBar';
import { useRequiredUserRole } from '../hooks/useRequiredUserRole';
import { AccessRole } from '../interfaces/user';
import { AuthLayout } from '../layouts/AuthLayout';
import { MainLayout, mainLayoutLoader } from '../layouts/MainLayout';
import { PublicLayoutCommon } from '../layouts/PublicLayoutCommon';
import { PublicLayoutMediator } from '../layouts/PublicLayoutMediator';
import { PublicMainLayout } from '../layouts/PublicMainLayout';
import { AboutPage } from '../routes/AboutPage';
import { DashboardAdministrationPage } from '../routes/DashboardAdministrationPage/DashboardAdministrationPage';
import { DashboardCollectionsPage } from '../routes/DashboardCollectionsPage';
import { DashboardEditCollectionPage } from '../routes/DashboardEditCollectionPage/DashboardEditCollectionPage';
import { DashboardEditPostPage } from '../routes/DashboardEditPostPage/DashboardEditPostPage';
import { DashboardEditProfilePage } from '../routes/DashboardEditProfilePage';
import { DashboardH5PDetailsPage } from '../routes/DashboardH5PDetailsPage/DashboardH5PDetailsPage';
import { DashboardH5PPage } from '../routes/DashboardH5PPage/DashboardH5PPage';
import { DashboardHYMNDetailsPage } from '../routes/DashboardHYMNDetailsPage/DashboardHYMNDetailsPage';
import { DashboardHYMNPage } from '../routes/DashboardHYMNPage/DashboardHYMNPage';
import { DashboardInviteUserPage } from '../routes/DashboardInviteUserPage';
import { DashboardModerationPage } from '../routes/DashboardModerationPage/DashboardModerationPage';
import { DashboardModerationPostPage } from '../routes/DashboardModerationPostPage';
import { DashboardNewCollectionPage } from '../routes/DashboardNewCollectionPage/DashboardNewCollectionPage';
import { DashboardNewPostPage } from '../routes/DashboardNewPostPage/DashboardNewPostPage';
import { DashboardPage } from '../routes/DashboardPage/DashboardPage';
import { DashboardPostsPage } from '../routes/DashboardPostsPage';
import { DashboardProfilePage } from '../routes/DashboardProfilePage';
import { FAQPage } from '../routes/FAQPage';
import { LoginPage } from '../routes/LoginPage/LoginPage';
import { NotFoundPage } from '../routes/NotFoundPage';
import { PublicCollectionDetailsPage } from '../routes/PublicCollectionDetailsPage';
import { PublicCollectionsPage } from '../routes/PublicCollectionsPage';
import { PublicMainPage } from '../routes/PublicMainPage';
import { PublicMediatorsCollectionsPage } from '../routes/PublicMediatorsCollectionsPage';
import { PublicMediatorsCommentsPage } from '../routes/PublicMediatorsCommentsPage';
import { PublicMediatorsPage } from '../routes/PublicMediatorsPage';
import { PublicMediatorsProfilePage } from '../routes/PublicMediatorsProfilePage';
import { PublicPostDetailsPage } from '../routes/PublicPostDetailsPage';
import { PublicPostsPage } from '../routes/PublicPostsPage';
import { RegisterPage } from '../routes/RegisterPage/RegisterPage';
import { SearchResultsPage } from '../routes/SearchResultsPage';
import { objectKeysGeneric } from '../utils/object';

import { collectionLoader } from './loader/collections/collection';
import { collectionsLoader } from './loader/collections/collections';
import { dashboardAdministrationLoader } from './loader/dashboard/administration/administration';
import { dashboardEditCollectionLoader } from './loader/dashboard/collections/collection';
import { dashboardCollectionsLoader } from './loader/dashboard/collections/collections';
import { dashboardLoader } from './loader/dashboard/dashboard';
import { dashboardH5PLoader } from './loader/dashboard/h5p/all';
import { dashboardModerationLoader } from './loader/dashboard/moderation/moderation';
import { moderationPostLoader } from './loader/dashboard/moderation/post';
import { dashboardEditPostLoader } from './loader/dashboard/posts/post';
import { dashboardPostsLoader } from './loader/dashboard/posts/posts';
import { dashboardEditProfileLoader } from './loader/dashboard/profile/edit';
import { dashboardProfileLoader } from './loader/dashboard/profile/profile';
import { publicWithMediatorLayoutLoader } from './loader/layout/publicWithMediator';
import { mediatorsCollectionLoader } from './loader/mediators/collection';
import { mediatorsCollectionsLoader } from './loader/mediators/collections';
import { mediatorsLoader } from './loader/mediators/mediators';
import { mediatorsPostLoader } from './loader/mediators/post';
import { mediatorsCollectionPostsLoader } from './loader/mediators/posts';
import { postLoader } from './loader/posts/post';
import { postsLoader } from './loader/posts/posts';
import { searchLoader } from './loader/search/search';

// Utility type to extract the parameter keys from the route string
type ExtractParam<S extends string> = S extends `:${infer Param}` ? Param : never;

// Iterate over the route and extract all dynamic segments (e.g. :postId, :collectionId)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
type RouteParamsFromRoute<T extends string> = T extends `${infer _Start}:${infer Param}/${infer Rest}`
  ? { [K in ExtractParam<`:${Param}`> | keyof RouteParamsFromRoute<`/${Rest}`>]: string }
  : // eslint-disable-next-line @typescript-eslint/no-unused-vars
    T extends `${infer _Start}:${infer Param}`
    ? { [K in ExtractParam<`:${Param}`>]: string }
    : // eslint-disable-next-line @typescript-eslint/ban-types
      {};

export const replaceRouteParams = <T extends string>(route: T, params: RouteParamsFromRoute<T>): string => {
  let newRoute = route;
  objectKeysGeneric(params).forEach(key => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    newRoute = newRoute.replace(`:${String(key)}`, params[key] as any) as T;
  });
  return newRoute;
};

export enum ROUTE_SEGEMENTS {
  ROOT = '/',
  LOGIN = '/login',
  REGISTER = '/register',
  COLLECTIONS = '/collections',
  COLLECTION = '/collections/:collectionId',
  POSTS = '/posts',
  POST = '/posts/:postId',
  H5PS = '/h5p',
  H5P = '/h5p/:contentId',
  HYMNS = '/hymns',
  HYMN = '/hymns/:hymnKey',
  MEDIATORS = '/mediators',
  MEDIATOR = '/mediators/:mediatorId',
  COMMENTS = '/comments',
  PROFILE = '/profile',
  INVITE_USER = '/invite-user',
  SEARCH = '/search',
  DASHBOARD = '/dashboard',
  ABOUT = '/about',
  FAQ = '/faq',
  NOT_FOUND = '/404',
  MODERATION = '/moderation',
  ADMINISTRATION = '/administration',
  MODERATION_POST = '/moderation/:postId',
}

export const router = createBrowserRouter([
  // PUBLIC
  {
    // AUTH
    element: <AuthLayout />,
    children: [
      {
        path: ROUTE_SEGEMENTS.LOGIN,
        element: <LoginPage />,
      },
      {
        path: ROUTE_SEGEMENTS.REGISTER,
        element: <RegisterPage />,
      },
    ],
  },
  {
    element: <PublicLayoutCommon searchBar={<SearchBar />} />,
    id: 'public-layout',
    children: [
      {
        path: ROUTE_SEGEMENTS.ROOT,
        element: <PublicMainPage />,
        loader: args => collectionsLoader(args, { page: '1', take: '6', order: 'DESC', orderBy: 'createdAt' }),
      },
      {
        path: ROUTE_SEGEMENTS.MEDIATORS,
        element: <PublicMediatorsPage />,
        loader: mediatorsLoader,
      },
      {
        path: ROUTE_SEGEMENTS.COLLECTIONS,
        element: <PublicCollectionsPage key={ROUTE_SEGEMENTS.COLLECTIONS} />,
        loader: args => collectionsLoader(args, { page: '1', take: '6', order: 'DESC', orderBy: 'createdAt' }),
      },
      {
        path: ROUTE_SEGEMENTS.COLLECTION,
        element: <PublicCollectionDetailsPage />,
        loader: collectionLoader,
      },
      {
        path: `${ROUTE_SEGEMENTS.COLLECTION}${ROUTE_SEGEMENTS.POST}`,
        element: <PublicPostDetailsPage />,
        loader: postLoader,
      },
      {
        path: ROUTE_SEGEMENTS.POSTS,
        element: <PublicPostsPage />,
        loader: args => postsLoader(args, { page: '1', take: '6', order: 'DESC', orderBy: 'createdAt' }),
      },
      {
        path: ROUTE_SEGEMENTS.POST,
        element: <PublicPostDetailsPage />,
        loader: postLoader,
      },
      {
        path: ROUTE_SEGEMENTS.ABOUT,
        element: <AboutPage />,
      },
      {
        path: ROUTE_SEGEMENTS.FAQ,
        element: <FAQPage />,
      },
    ],
  },
  {
    element: <PublicLayoutMediator searchBar={<SearchBar />} />,
    loader: publicWithMediatorLayoutLoader,
    id: 'public-layout-mediator',
    children: [
      {
        path: `${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTIONS}`,
        element: <PublicMediatorsCollectionsPage />,
        loader: args => mediatorsCollectionsLoader(args, { page: '1', take: '6', order: 'DESC', orderBy: 'createdAt' }),
      },
      {
        path: `${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COMMENTS}`,
        element: <PublicMediatorsCommentsPage />,
      },
      {
        path: `${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.PROFILE}`,
        element: <PublicMediatorsProfilePage />,
      },

      {
        path: `${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTION}`,
        element: <PublicCollectionDetailsPage />,
        loader: mediatorsCollectionLoader,
      },
      {
        path: `${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTION}${ROUTE_SEGEMENTS.POST}`,
        element: <PublicPostDetailsPage />,
        loader: mediatorsPostLoader,
      },
      {
        path: `${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTION}${ROUTE_SEGEMENTS.POSTS}`,
        element: <PublicPostsPage />,
        loader: mediatorsCollectionPostsLoader,
      },
    ],
  },
  {
    element: <PublicMainLayout searchBar={null} />,
    id: 'public-layout-search',
    children: [
      {
        path: ROUTE_SEGEMENTS.SEARCH,
        element: <SearchResultsPage />,
        loader: searchLoader,
      },
    ],
  },

  {
    // LOGGEDIN AS SECURITYBROKER
    element: <MainLayout />,
    loader: mainLayoutLoader,
    children: [
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardPage />
          </RequireRole>
        ),
        loader: args =>
          dashboardLoader(args, {
            postsOrderBy: 'createdAt',
            postsOrder: 'DESC',
            collectionsOrderBy: 'createdAt',
            collectionsOrder: 'DESC',
          }),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTIONS}`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardCollectionsPage />
          </RequireRole>
        ),
        loader: args => dashboardCollectionsLoader(args, { page: '1', take: '6', order: 'DESC', orderBy: 'createdAt' }),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTIONS}/new`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardNewCollectionPage />
          </RequireRole>
        ),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTION}/edit`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardEditCollectionPage />
          </RequireRole>
        ),
        loader: dashboardEditCollectionLoader,
      },

      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POSTS}`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardPostsPage />
          </RequireRole>
        ),
        loader: args => dashboardPostsLoader(args, { page: '1', take: '6', order: 'DESC', orderBy: 'createdAt' }),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POSTS}/new`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardNewPostPage />
          </RequireRole>
        ),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POST}/edit`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardEditPostPage />
          </RequireRole>
        ),
        loader: dashboardEditPostLoader,
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.PROFILE}`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardProfilePage />
          </RequireRole>
        ),
        loader: dashboardProfileLoader,
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.PROFILE}/edit`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardEditProfilePage />
          </RequireRole>
        ),
        loader: dashboardEditProfileLoader,
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.H5PS}`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardH5PPage />
          </RequireRole>
        ),
        loader: dashboardH5PLoader,
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.H5P}`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardH5PDetailsPage />
          </RequireRole>
        ),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.HYMNS}`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardHYMNPage />
          </RequireRole>
        ),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.HYMN}`,
        element: (
          <RequireRole requiredRoles={['mediator']}>
            <DashboardHYMNDetailsPage />
          </RequireRole>
        ),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.INVITE_USER}`,
        element: (
          <RequireRole requiredRoles={['mediator', 'admin']}>
            <DashboardInviteUserPage />
          </RequireRole>
        ),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.MODERATION}`,
        element: (
          <RequireRole requiredRoles={['moderator']}>
            <DashboardModerationPage />
          </RequireRole>
        ),
        loader: args => dashboardModerationLoader(args, { page: '1', take: '6', order: 'DESC', orderBy: 'createdAt' }),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.ADMINISTRATION}`,
        element: (
          <RequireRole requiredRoles={['admin']}>
            <DashboardAdministrationPage />
          </RequireRole>
        ),
        loader: args => dashboardAdministrationLoader(args, { page: '1', take: '6', order: 'DESC', orderBy: 'createdAt' }),
      },
      {
        path: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.MODERATION_POST}`,
        element: (
          <RequireRole requiredRoles={['moderator']}>
            <DashboardModerationPostPage />
          </RequireRole>
        ),
        loader: moderationPostLoader,
      },
    ],
  },

  {
    path: ROUTE_SEGEMENTS.NOT_FOUND,
    element: <NotFoundPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export function RequireRole({ children, requiredRoles }: { children: JSX.Element; requiredRoles: AccessRole[] }) {
  const checkRole = useRequiredUserRole();
  const location = useLocation();

  if (!checkRole(requiredRoles)) {
    // Redirect to login or unauthorized page
    console.log('sdfsdf');
    return <Navigate to={ROUTE_SEGEMENTS.LOGIN} state={{ from: location }} replace />;
    // Or: return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
