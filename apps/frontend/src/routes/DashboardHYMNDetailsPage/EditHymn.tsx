import { FunctionComponent, useEffect, useRef, useState } from 'react';

import { HYMN_CCM_EDITOR_SCRIPT_SRC, HYMN_EDITOR_CONFIG, HYMN_SCRIPT_SRC } from '../../constants';
import { useLoadScript } from '../../hooks/useLoadScript';

interface Props {
  hymnKey: string;
}

export const EditHymn: FunctionComponent<Props> = ({ hymnKey }) => {
  const scriptLoaded = useLoadScript(HYMN_SCRIPT_SRC);
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hymnLoading, setHymnLoading] = useState(true);

  const load = async () => {
    if (!elementRef.current || !scriptLoaded) {
      return;
    }
    setError(null);
    setHymnLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ccm = (window as any).ccm;
    const hymn_editor = await ccm.component(HYMN_CCM_EDITOR_SCRIPT_SRC);

    const inst = await hymn_editor.start({
      src: ['ccm.load', HYMN_EDITOR_CONFIG],
      'data.key': hymnKey.split(','), //[app_key, user_key]
    });

    setHymnLoading(false);

    elementRef.current.appendChild(inst.root);
  };

  useEffect(() => {
    if (!scriptLoaded || !elementRef.current) {
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scriptLoaded, elementRef]);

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
