import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';

import { HYMN_CCM2_BASE, HYMN_SCRIPT_SRC } from '../../../../constants';
import { useLoadScript } from '../../../../hooks/useLoadScript';
import { HymnConfig } from '../../../../interfaces/hymn';
import { useUserStore } from '../../../../store/user';

interface Props {
  onSelect: (key: string) => void;
}

export const HymnContentEditSelection: React.FC<Props> = ({ onSelect }) => {
  const scriptLoaded = useLoadScript(HYMN_SCRIPT_SRC);
  const user = useUserStore(state => state.user);

  const [dbResults, setDbResults] = useState<HymnConfig[]>([]);
  const [loading, setLoading] = useState(true);

  const loadConfigs = useCallback(async () => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ccm = (window as any).ccm;
    const db_result: HymnConfig[] = await ccm.get(
      {
        url: HYMN_CCM2_BASE,
        name: 'ng_hymn_configs',
      },
      { user: user?.id },
    );
    // Filter out items with type 'iframe'
    const cleanedUpResult = db_result.filter(item => {
      return item.type !== 'iframe';
    });

    setDbResults(cleanedUpResult);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    if (!scriptLoaded) {
      return;
    }
    loadConfigs();
  }, [loadConfigs, scriptLoaded]);

  if (loading) {
    return <div>Loading</div>;
  }

  return (
    <FormControl fullWidth>
      <InputLabel>Hymn auswählen</InputLabel>
      <Select
        value={''}
        label="Hymn auswählen"
        onChange={e => {
          onSelect(e.target.value);
        }}>
        {dbResults.map((item, index) => (
          <MenuItem key={item.novel.title + index} value={item.key.join(',')}>
            {item.novel.title}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
