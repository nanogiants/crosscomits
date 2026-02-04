import { Stack } from '@mui/material';
import { useParams } from 'react-router-dom';

import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { Backbutton } from '../../components/buttons/Backbutton';
import { ROUTE_SEGEMENTS } from '../../router';

import { EditHymn } from './EditHymn';
import { NewHymn } from './NewHymn';

export function DashboardHYMNDetailsPage() {
  const { hymnKey } = useParams();

  if (!hymnKey) {
    return <div>HymnKey is required</div>;
  }

  return (
    <Stack width={'100%'}>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.HYMNS}`}></Backbutton>
      </DashboardAppbarbase>
      <Stack padding="32px">
        <Stack>{hymnKey === 'new' ? <NewHymn /> : <EditHymn hymnKey={hymnKey}></EditHymn>}</Stack>
      </Stack>
    </Stack>
  );
}
