import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  UniqueIdentifier,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  horizontalListSortingStrategy,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Stack } from '@mui/material';
import { useMemo } from 'react';

import { moveInArray } from '../utils/array';

import { SortableHandle, SortableItem } from './SortableItem';

interface Props<T extends { id: UniqueIdentifier }> {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T) => React.ReactNode;
  handle?: SortableHandle;
  strategy?: 'horizontal' | 'vertical' | 'rect';
}

export const Sortable = <T extends { id: UniqueIdentifier }>({ items, onChange, renderItem, handle, strategy }: Props<T>) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const usedStrategy = useMemo(() => {
    switch (strategy) {
      case 'horizontal':
        return horizontalListSortingStrategy;
      case 'vertical':
        return verticalListSortingStrategy;
      case 'rect':
        return rectSortingStrategy;
      default:
        return undefined;
    }
  }, [strategy]);

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items} strategy={usedStrategy}>
        <Stack gap="24px" direction="row" flexWrap="wrap">
          {items.map(item => (
            <SortableItem id={item.id} key={item.id} handle={handle}>
              {renderItem(item)}
            </SortableItem>
          ))}
        </Stack>
      </SortableContext>
    </DndContext>
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over == null) {
      return;
    }
    if (active.id !== over.id) {
      const newItems = moveInArray(
        items,
        items.findIndex(i => i.id === active.id),
        items.findIndex(i => i.id === over.id),
      );
      onChange(newItems);
    }
  }
};
