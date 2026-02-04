import { FunctionComponent, useCallback, useEffect, useRef, useState } from 'react';

import { HYMN_CCM2_BASE, HYMN_CCM_SCRIPT_SRC, HYMN_SCRIPT_SRC } from '../constants';
import { useLoadScript } from '../hooks/useLoadScript';
import { apiService } from '../services/api';

interface Props {
  hymnKey: string;
}

export const HymnViewer: FunctionComponent<Props> = ({ hymnKey }) => {
  const scriptLoaded = useLoadScript(HYMN_SCRIPT_SRC);
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hymnLoading, setHymnLoading] = useState(true);

  const load = useCallback(async () => {
    if (!elementRef.current) {
      return;
    }
    setError(null);
    setHymnLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ccm = (window as any).ccm;
    const hymn = await ccm.component(HYMN_CCM_SCRIPT_SRC);
    const db_result = await ccm.get({ url: HYMN_CCM2_BASE, name: 'ng_hymn_configs' }, hymnKey.split(','));

    if (!db_result) {
      setError('No hymn data found');
      try {
        // data not present, try to delete it from our side
        await apiService.hymn.delete(hymnKey);
      } catch {
        //
      }
      return;
    }
    if (Array.isArray(db_result)) {
      setError('db_result is an array');
      return;
    }

    setHymnLoading(false);

    const inst = await hymn.start(db_result);
    elementRef.current.appendChild(inst.root);
  }, [hymnKey]);

  useEffect(() => {
    if (!scriptLoaded || !elementRef.current) {
      return;
    }

    load();
  }, [scriptLoaded, elementRef, load]);

  const renderContent = () => {
    if (error) {
      return <div className="hymnError">{error}</div>;
    }
    if (hymnLoading) {
      return <div className="hymnLoading">Loading...</div>;
    }
    return null;
  };

  return <div ref={elementRef}>{renderContent()}</div>;
};
