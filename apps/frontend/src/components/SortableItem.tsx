import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DragHandleIcon from '@mui/icons-material/DragHandle';
import { SvgIconOwnProps } from '@mui/material';
import { CSSProperties, FunctionComponent, PropsWithChildren, useMemo } from 'react';

export interface SortableHandle {
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  color?: SvgIconOwnProps['color'];
}

interface Props extends PropsWithChildren {
  id: string | number;
  handle?: SortableHandle;
}

export const SortableItem: FunctionComponent<Props> = props => {
  const { attributes, listeners, setNodeRef, transform } = useSortable({ id: props.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    position: 'relative' as any,
  };

  const containerListeners = useMemo(() => {
    if (props.handle) {
      return {};
    }
    return listeners;
  }, [listeners, props.handle]);

  const handleStyle: CSSProperties = {
    position: 'absolute',
    cursor: 'grab',
    top: props.handle?.top,
    left: props.handle?.left,
    right: props.handle?.right,
    bottom: props.handle?.bottom,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...containerListeners}>
      {props.children}
      {props.handle && <DragHandleIcon {...listeners} style={handleStyle} color={props.handle.color ?? 'primary'} />}
    </div>
  );
};
