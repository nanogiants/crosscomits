import { LoaderFunctionArgs, redirect, replace } from 'react-router-dom';

import { ROUTE_SEGEMENTS } from '../../..';
import { GetPaginatedPayload, Paginated } from '../../../../interfaces/pagination';
import { apiService } from '../../../../services/api';
import { AdministrationResponseDto } from '../../../../services/api/administration';
import { getQueryParamByRequest, removeNotRequiredParams, setRequiredParams } from '../../../../utils/queryParams';

export interface DashboardAdministrationData {
  administrationData: Paginated<AdministrationResponseDto>;
}

export type DashboardAdministrationDataLoaderParams = {
  page: string;
  take: string;
  order: 'ASC' | 'DESC';
  orderBy: keyof AdministrationResponseDto;
};

export const dashboardAdministrationLoader = async (
  { request }: LoaderFunctionArgs<unknown>,
  requiredParams: DashboardAdministrationDataLoaderParams,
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
      orderBy: getQueryParamByRequest<keyof AdministrationResponseDto>(request, 'orderBy'),
    };
    const administrationData = await apiService.administration.getAll(pagination);

    return {
      administrationData,
    };
  } catch (error) {
    return redirect(ROUTE_SEGEMENTS.LOGIN);
  }
};
