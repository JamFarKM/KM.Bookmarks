import { useState } from 'react';
import { Group } from '../types';
import Tile from './Tile';
import SubGroup from './SubGroup';
import DropdownMenu, { MenuItem } from './DropdownMenu';
import './TileGroup.css';

interface TileGroupProps {
  group: Group;
  onEditTile?: (tileId: string, subGroupId?: string) => void;
  onDeleteTile?: (tileId: string, subGroupId?: string) => void;
  onAddTile?: () => void;
  onEditGroup?: () => void;
  onDeleteGroup?: () => void;
  onReorderTiles?: (tileIds: string[]) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  onAddSubGroup?: () => void;
  onEditSubGroup?: (subGroupId: string) => void;
  onDeleteSubGroup?: (subGroupId: string) => void;
  onSetSubGroupLink?: (subGroupId: string) => void;
  onAddTileToSubGroup?: (subGroupId: string) => void;
  onReorderTilesInSubGroup?: (subGroupId: string, tileIds: string[]) => void;
  onMoveTile?: (tileId: string, fromSubGroupId: string | null, toSubGroupId: string | null) => void;
  onReorderSubGroups?: (subGroupIds: string[]) => void;
}

function TileGroup({
  group,
  onEditTile,
  onDeleteTile,
  onAddTile,
  onEditGroup,
  onDeleteGroup,
  onReorderTiles,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  onAddSubGroup,
  onEditSubGroup,
  onDeleteSubGroup,
  onSetSubGroupLink,
  onAddTileToSubGroup,
  onReorderTilesInSubGroup,
  onMoveTile,
  onReorderSubGroups,
}: TileGroupProps) {
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null);
  const [draggedFromSubGroupId, setDraggedFromSubGroupId] = useState<string | null>(null);
  const [draggedSubGroupId, setDraggedSubGroupId] = useState<string | null>(null);

  const handleDragStart = (tileId: string, subGroupId?: string) => (e: React.DragEvent) => {
    setDraggedTileId(tileId);
    setDraggedFromSubGroupId(subGroupId || null);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (targetTileId: string, targetSubGroupId?: string) => async (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedTileId || draggedTileId === targetTileId) {
      setDraggedTileId(null);
      setDraggedFromSubGroupId(null);
      return;
    }

    const targetSubGroupIdNormalized = targetSubGroupId || null;
    const draggedFromSubGroupIdNormalized = draggedFromSubGroupId;

    // If dragging within the same container, reorder
    if (draggedFromSubGroupIdNormalized === targetSubGroupIdNormalized) {
      if (targetSubGroupIdNormalized && onReorderTilesInSubGroup) {
        const subGroup = group.subGroups?.find((sg) => sg.id === targetSubGroupIdNormalized);
        if (!subGroup) {
          setDraggedTileId(null);
          setDraggedFromSubGroupId(null);
          return;
        }

        const sortedTiles = [...subGroup.tiles].sort((a, b) => a.order - b.order);
        const draggedIndex = sortedTiles.findIndex((t) => t.id === draggedTileId);
        const targetIndex = sortedTiles.findIndex((t) => t.id === targetTileId);

        if (draggedIndex === -1 || targetIndex === -1) {
          setDraggedTileId(null);
          setDraggedFromSubGroupId(null);
          return;
        }

        const newTiles = [...sortedTiles];
        const [removed] = newTiles.splice(draggedIndex, 1);
        newTiles.splice(targetIndex, 0, removed);

        onReorderTilesInSubGroup(targetSubGroupIdNormalized, newTiles.map((t) => t.id));
      } else if (!targetSubGroupIdNormalized && onReorderTiles) {
        const sortedTiles = [...group.tiles].sort((a, b) => a.order - b.order);
        const draggedIndex = sortedTiles.findIndex((t) => t.id === draggedTileId);
        const targetIndex = sortedTiles.findIndex((t) => t.id === targetTileId);

        if (draggedIndex === -1 || targetIndex === -1) {
          setDraggedTileId(null);
          setDraggedFromSubGroupId(null);
          return;
        }

        const newTiles = [...sortedTiles];
        const [removed] = newTiles.splice(draggedIndex, 1);
        newTiles.splice(targetIndex, 0, removed);

        onReorderTiles(newTiles.map((t) => t.id));
      }
    } else if (onMoveTile) {
      if (targetSubGroupIdNormalized && onReorderTilesInSubGroup) {
        const subGroup = group.subGroups?.find((sg) => sg.id === targetSubGroupIdNormalized);
        const sortedTiles = subGroup ? [...subGroup.tiles].sort((a, b) => a.order - b.order) : [];
        const targetIndex = sortedTiles.findIndex((t) => t.id === targetTileId);
        const newTileIds = sortedTiles.map((t) => t.id);
        const insertIndex = targetIndex === -1 ? newTileIds.length : targetIndex;
        newTileIds.splice(insertIndex, 0, draggedTileId);

        await onMoveTile(draggedTileId, draggedFromSubGroupIdNormalized, targetSubGroupIdNormalized);
        await onReorderTilesInSubGroup(targetSubGroupIdNormalized, newTileIds);
      } else if (!targetSubGroupIdNormalized && onReorderTiles) {
        const sortedTiles = [...group.tiles].sort((a, b) => a.order - b.order);
        const targetIndex = sortedTiles.findIndex((t) => t.id === targetTileId);
        const newTileIds = sortedTiles.map((t) => t.id);
        const insertIndex = targetIndex === -1 ? newTileIds.length : targetIndex;
        newTileIds.splice(insertIndex, 0, draggedTileId);

        await onMoveTile(draggedTileId, draggedFromSubGroupIdNormalized, null);
        await onReorderTiles(newTileIds);
      } else {
        await onMoveTile(draggedTileId, draggedFromSubGroupIdNormalized, targetSubGroupIdNormalized);
      }
    }

    setDraggedTileId(null);
    setDraggedFromSubGroupId(null);
  };

  const handleUngroupedDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedTileId) return;

    if (draggedFromSubGroupId) {
      if (onMoveTile) {
        await onMoveTile(draggedTileId, draggedFromSubGroupId, null);
      }
    } else if (onReorderTiles) {
      const sortedTiles = [...group.tiles].sort((a, b) => a.order - b.order);
      const remaining = sortedTiles.filter((t) => t.id !== draggedTileId);
      remaining.push({ id: draggedTileId } as any);
      onReorderTiles(remaining.map((t) => t.id));
    }

    setDraggedTileId(null);
    setDraggedFromSubGroupId(null);
  };

  const handleDragEnd = () => {
    setDraggedTileId(null);
    setDraggedFromSubGroupId(null);
  };

  const handleEmptySubGroupDrop = (subGroupId: string) => async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedTileId || !onMoveTile) return;
    if (draggedFromSubGroupId === subGroupId) return;

    await onMoveTile(draggedTileId, draggedFromSubGroupId, subGroupId);
    setDraggedTileId(null);
    setDraggedFromSubGroupId(null);
  };

  const handleSubGroupDragEnd = () => {
    setDraggedSubGroupId(null);
  };

  // Sub-group drag handlers - these return functions that can be used as event handlers
  const createSubGroupDragStart = (subGroupId: string) => (e: React.DragEvent) => {
    setDraggedSubGroupId(subGroupId);
    e.dataTransfer.effectAllowed = 'move';
    e.stopPropagation();
  };

  const createSubGroupDragOver = () => (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
  };

  const createSubGroupDrop = (targetSubGroupId: string) => (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedSubGroupId || draggedSubGroupId === targetSubGroupId || !onReorderSubGroups) return;

    const sortedSubGroups = [...(group.subGroups || [])].sort((a, b) => a.order - b.order);
    const draggedIndex = sortedSubGroups.findIndex((sg) => sg.id === draggedSubGroupId);
    const targetIndex = sortedSubGroups.findIndex((sg) => sg.id === targetSubGroupId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newSubGroups = [...sortedSubGroups];
    const [removed] = newSubGroups.splice(draggedIndex, 1);
    newSubGroups.splice(targetIndex, 0, removed);

    onReorderSubGroups(newSubGroups.map((sg) => sg.id));
    setDraggedSubGroupId(null);
  };

  const menuItems: MenuItem[] = [];
  if (onMoveUp && !isFirst) {
    menuItems.push({ label: 'Move Up', icon: '⬆️', onClick: onMoveUp });
  }
  if (onMoveDown && !isLast) {
    menuItems.push({ label: 'Move Down', icon: '⬇️', onClick: onMoveDown });
  }
  if (onAddSubGroup) {
    menuItems.push({ label: 'Add Sub-Group', icon: '📁', onClick: onAddSubGroup });
  }
  if (onAddTile) {
    menuItems.push({ label: 'Add Bookmark', icon: '➕', onClick: onAddTile });
  }
  if (onEditGroup) {
    menuItems.push({ label: 'Edit Group', icon: '✏️', onClick: onEditGroup });
  }
  if (onDeleteGroup) {
    menuItems.push({ label: 'Delete Group', icon: '🗑️', onClick: onDeleteGroup, danger: true });
  }

  return (
    <div className="tile-group">
      <div className="tile-group-header">
        <h2 className="tile-group-title">{group.name}</h2>
        {menuItems.length > 0 && (
          <div className="tile-group-actions">
            <DropdownMenu items={menuItems} />
          </div>
        )}
      </div>

      {/* Render sub-groups */}
      {group.subGroups && group.subGroups.length > 0 && (
        <div className="sub-groups-container">
          {group.subGroups
            .sort((a, b) => a.order - b.order)
            .map((subGroup) => {
              const handleSubGroupDrop = (e: React.DragEvent) => {
                e.preventDefault();
                e.stopPropagation();
                if (draggedTileId && draggedFromSubGroupId !== subGroup.id && onMoveTile) {
                  onMoveTile(draggedTileId, draggedFromSubGroupId, subGroup.id);
                  setDraggedTileId(null);
                  setDraggedFromSubGroupId(null);
                }
              };

              const handleSubGroupDragOver = (e: React.DragEvent) => {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = 'move';
              };

              return (
                <div key={subGroup.id}>
                  <div
                    onDrop={handleSubGroupDrop}
                    onDragOver={handleSubGroupDragOver}
                    className={draggedTileId && draggedFromSubGroupId !== subGroup.id ? 'drop-target' : ''}
                  >
                    <SubGroup
                      groupId={group.id}
                      subGroup={subGroup}
                      onEditTile={onEditTile ? (tileId) => onEditTile(tileId, subGroup.id) : undefined}
                      onDeleteTile={onDeleteTile ? (tileId) => onDeleteTile(tileId, subGroup.id) : undefined}
                      onAddTile={onAddTileToSubGroup ? () => onAddTileToSubGroup(subGroup.id) : undefined}
                    onEditSubGroup={onEditSubGroup ? () => onEditSubGroup(subGroup.id) : undefined}
                    onDeleteSubGroup={onDeleteSubGroup ? () => onDeleteSubGroup(subGroup.id) : undefined}
                    onSetTitleLink={onSetSubGroupLink ? () => onSetSubGroupLink(subGroup.id) : undefined}
                    onReorderTiles={onReorderTilesInSubGroup ? (tileIds) => onReorderTilesInSubGroup(subGroup.id, tileIds) : undefined}
                    onDragStart={(tileId) => handleDragStart(tileId, subGroup.id)}
                    onDrop={(targetTileId) => handleDrop(targetTileId, subGroup.id)}
                    onDropEmpty={handleEmptySubGroupDrop(subGroup.id)}
                    onDragEnd={handleDragEnd}
                    isDragging={draggedTileId}
                      onSubGroupDragStart={createSubGroupDragStart(subGroup.id)}
                      onSubGroupDragOver={createSubGroupDragOver()}
                      onSubGroupDrop={createSubGroupDrop(subGroup.id)}
                      onSubGroupDragEnd={handleSubGroupDragEnd}
                      isSubGroupDragging={draggedSubGroupId === subGroup.id}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Render ungrouped tiles */}
      {group.tiles.length > 0 && (
        <div
          className={`ungrouped-tiles-section ${group.subGroups && group.subGroups.length > 0 ? 'ungrouped-tiles-padded' : ''}`}
        >
          <div
            className="tile-grid"
            onDragOver={handleDragOver}
            onDrop={handleUngroupedDrop}
          >
            {group.tiles
              .sort((a, b) => a.order - b.order)
              .map((tile) => (
                <Tile
                  key={tile.id}
                  tile={tile}
                  onEdit={onEditTile ? () => onEditTile(tile.id) : undefined}
                  onDelete={onDeleteTile ? () => onDeleteTile(tile.id) : undefined}
                  onDragStart={handleDragStart(tile.id)}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop(tile.id)}
                  onDragEnd={handleDragEnd}
                  isDragging={draggedTileId === tile.id}
                />
              ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {group.tiles.length === 0 && (!group.subGroups || group.subGroups.length === 0) && (
        <div className="empty-group">No bookmarks or sub-groups yet.</div>
      )}
    </div>
  );
}

export default TileGroup;
