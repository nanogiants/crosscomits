import { H5PPlayerUI } from '@lumieducation/h5p-react';
import React, { useEffect, useRef, useState } from 'react';

import { apiService } from '../../../../services/api';
import { H5PContent } from '../../../../services/api/posts';

interface Props {
  content: H5PContent;
}

export const PostContentH5PLive: React.FC<Props> = ({ content }) => {
  const h5pEditor = useRef<H5PPlayerUI>(null);
  const [contextId, setContextId] = useState<string | undefined>(undefined);
  const [asUserId, setAsUserId] = useState<string | undefined>(undefined);
  const [readOnlyState, setReadOnlyState] = useState<boolean>(false);

  useEffect(() => {
    console.log('Mounted Player');
  }, []);

  const onPlayerInitialized = (contentId: string) => {
    console.log('onPlayerInitialized', contentId);
  };

  return (
    <H5PPlayerUI
      ref={h5pEditor}
      contentId={content.value.h5p.contentId}
      contextId={contextId}
      asUserId={asUserId}
      readOnlyState={readOnlyState}
      loadContentCallback={(contentId, contextId, asUserId, readOnlyState) => {
        return apiService.h5p.getPlay({
          contentId,
          contextId,
          asUserId,
          readOnlyState,
        });
      }}
      onInitialized={onPlayerInitialized}
      onxAPIStatement={(statement, context, event) => console.log(statement, context, event)}></H5PPlayerUI>
  );
};

export default PostContentH5PLive;
