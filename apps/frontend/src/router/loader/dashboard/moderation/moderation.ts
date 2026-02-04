import { LoaderFunctionArgs, redirect, replace } from 'react-router-dom';

import { ROUTE_SEGEMENTS } from '../../..';
import { GetPaginatedPayload, Paginated } from '../../../../interfaces/pagination';
import { apiService } from '../../../../services/api';
import { ModerationResponseDto } from '../../../../services/api/moderation';
import { getQueryParamByRequest, removeNotRequiredParams, setRequiredParams } from '../../../../utils/queryParams';

export interface DashboardModerationData {
  moderationData: Paginated<ModerationResponseDto>;
}

export type DashboardModerationDataLoaderParams = {
  page: string;
  take: string;
  order: 'ASC' | 'DESC';
  orderBy: keyof ModerationResponseDto;
};

export const dashboardModerationLoader = async (
  { request }: LoaderFunctionArgs<unknown>,
  requiredParams: DashboardModerationDataLoaderParams,
) => {
  try {
    const { missedParams, queryParams } = setRequiredParams(request, requiredParams);
    const { deletedParams, queryParams: cleanedUpQueryParams } = removeNotRequiredParams(queryParams, requiredParams);
    if (missedParams || deletedParams) {
      return replace(`${new URL(request.url).pathname}?${cleanedUpQueryParams.toString()}`);
    }

    const pagination: GetPaginatedPayload = {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      page: parseInt(getQueryParamByRequest(request, 'page')!, 10),
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      take: parseInt(getQueryParamByRequest(request, 'take')!, 10),
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      order: getQueryParamByRequest<GetPaginatedPayload['order']>(request, 'order')!,
      orderBy: getQueryParamByRequest<keyof ModerationResponseDto>(request, 'orderBy'),
    };
    const moderationData = await apiService.moderation.getAll(pagination);

    return {
      moderationData,
    };
  } catch (error) {
    return redirect(ROUTE_SEGEMENTS.NOT_FOUND);
  }
};
