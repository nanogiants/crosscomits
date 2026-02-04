import { redirect } from 'react-router-dom';

import { ROUTE_SEGEMENTS } from '../../..';
import { apiService } from '../../../../services/api';
import { GetAllH5PContentResponseDTO } from '../../../../services/api/h5p';

export interface DashboardH5PLoaderData {
  contents: GetAllH5PContentResponseDTO[];
}

export const dashboardH5PLoader = async () => {
  try {
    const contents = await apiService.h5p.list();

    return {
      contents,
    };
  } catch (error) {
    return redirect(ROUTE_SEGEMENTS.NOT_FOUND);
  }
};
