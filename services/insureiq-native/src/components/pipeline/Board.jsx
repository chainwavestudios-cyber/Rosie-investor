import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

export default function Board({ items, stages, onMove, renderCard }) {
  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    const item = items.find((i) => i.id === result.draggableId);
    if (!item || item.stage === result.destination.droppableId) return;
    await onMove(item, result.destination.droppableId);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="scroll-quiet flex gap-3 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const columnItems = items.filter((i) => i.stage === stage.key);
          return (
            <Droppable droppableId={stage.key} key={stage.key}>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="w-[248px] shrink-0">
                  <div className="mb-2.5 flex items-baseline justify-between border-b border-border pb-2">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                      {stage.label}
                    </span>
                    <span className="font-mono text-[9.5px] text-muted-foreground">{columnItems.length}</span>
                  </div>
                  <div className="flex min-h-[140px] flex-col gap-2">
                    {columnItems.map((item, index) => (
                      <Draggable draggableId={item.id} index={index} key={item.id}>
                        {(drag) => (
                          <div ref={drag.innerRef} {...drag.draggableProps} {...drag.dragHandleProps}>
                            {renderCard(item)}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          );
        })}
      </div>
    </DragDropContext>
  );
}