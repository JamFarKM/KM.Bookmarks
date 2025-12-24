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
  onMoveTileAcrossGroups?: (
    fromGroupId: string,
    toGroupId: string,
    tileId: string,
    fromSubGroupId: string | null,
    toSubGroupId: string | null
  ) => void;
  onMoveSubGroupAcrossGroups?: (fromGroupId: string, toGroupId: string, subGroupId: string) => void;
  onReorderSubGroups?: (subGroupIds: string[]) => void;
  isDragDisabled?: boolean;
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
  onMoveTileAcrossGroups,
  onMoveSubGroupAcrossGroups,
  onReorderSubGroups,
  isDragDisabled,
}: TileGroupProps) {
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null);
  const [draggedFromSubGroupId, setDraggedFromSubGroupId] = useState<string | null>(null);
  const [draggedSubGroupId, setDraggedSubGroupId] = useState<string | null>(null);

  const handleDragStart = (tileId: string, subGroupId?: string) => (e: React.DragEvent) => {
    if (isDragDisabled) {
      e.preventDefault();
      return;
    }
    setDraggedTileId(tileId);
    setDraggedFromSubGroupId(subGroupId || null);
    e.dataTransfer.setData('application/json', JSON.stringify({
      type: 'tile',
      tileId,
      fromGroupId: group.id,
      fromSubGroupId: subGroupId || null,
    }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (isDragDisabled) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const getDragPayload = (e: React.DragEvent) => {
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed;
    } catch {
      return null;
    }
  };

  const handleDrop = (targetTileId: string, targetSubGroupId?: string) => async (e: React.DragEvent) => {
    if (isDragDisabled) return;
    e.preventDefault();
    const payload = getDragPayload(e);
    const effectiveTileId = draggedTileId || payload?.tileId;
    const effectiveFromSubGroupId = draggedFromSubGroupId ?? payload?.fromSubGroupId ?? null;
    const effectiveFromGroupId = payload?.fromGroupId as string | undefined;

    if (!effectiveTileId || effectiveTileId === targetTileId) {
      setDraggedTileId(null);
      setDraggedFromSubGroupId(null);
      return;
    }

    const targetSubGroupIdNormalized = targetSubGroupId || null;
    const draggedFromSubGroupIdNormalized = effectiveFromSubGroupId;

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
        const draggedIndex = sortedTiles.findIndex((t) => t.id === effectiveTileId);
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
        const draggedIndex = sortedTiles.findIndex((t) => t.id === effectiveTileId);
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
        newTileIds.splice(insertIndex, 0, effectiveTileId);

        if (effectiveFromGroupId && effectiveFromGroupId !== group.id && onMoveTileAcrossGroups) {
          await onMoveTileAcrossGroups(effectiveFromGroupId, group.id, effectiveTileId, draggedFromSubGroupIdNormalized, targetSubGroupIdNormalized);
        } else {
          await onMoveTile(effectiveTileId, draggedFromSubGroupIdNormalized, targetSubGroupIdNormalized);
        }
        await onReorderTilesInSubGroup(targetSubGroupIdNormalized, newTileIds);
      } else if (!targetSubGroupIdNormalized && onReorderTiles) {
        const sortedTiles = [...group.tiles].sort((a, b) => a.order - b.order);
        const targetIndex = sortedTiles.findIndex((t) => t.id === targetTileId);
        const newTileIds = sortedTiles.map((t) => t.id);
        const insertIndex = targetIndex === -1 ? newTileIds.length : targetIndex;
        newTileIds.splice(insertIndex, 0, effectiveTileId);

        if (effectiveFromGroupId && effectiveFromGroupId !== group.id && onMoveTileAcrossGroups) {
          await onMoveTileAcrossGroups(effectiveFromGroupId, group.id, effectiveTileId, draggedFromSubGroupIdNormalized, null);
        } else {
          await onMoveTile(effectiveTileId, draggedFromSubGroupIdNormalized, null);
        }
        await onReorderTiles(newTileIds);
      } else {
        if (effectiveFromGroupId && effectiveFromGroupId !== group.id && onMoveTileAcrossGroups) {
          await onMoveTileAcrossGroups(effectiveFromGroupId, group.id, effectiveTileId, draggedFromSubGroupIdNormalized, targetSubGroupIdNormalized);
        } else {
          await onMoveTile(effectiveTileId, draggedFromSubGroupIdNormalized, targetSubGroupIdNormalized);
        }
      }
    }

    setDraggedTileId(null);
    setDraggedFromSubGroupId(null);
  };

  const handleUngroupedDrop = async (e: React.DragEvent) => {
    if (isDragDisabled) return;
    e.preventDefault();
    const payload = getDragPayload(e);
    const effectiveTileId = draggedTileId || payload?.tileId;
    const effectiveFromSubGroupId = draggedFromSubGroupId ?? payload?.fromSubGroupId ?? null;
    const effectiveFromGroupId = payload?.fromGroupId as string | undefined;
    if (!effectiveTileId) return;

    if (effectiveFromSubGroupId) {
      if (effectiveFromGroupId && effectiveFromGroupId !== group.id && onMoveTileAcrossGroups) {
        await onMoveTileAcrossGroups(effectiveFromGroupId, group.id, effectiveTileId, effectiveFromSubGroupId, null);
      } else if (onMoveTile) {
        await onMoveTile(effectiveTileId, effectiveFromSubGroupId, null);
      }
    } else if (onReorderTiles) {
      const sortedTiles = [...group.tiles].sort((a, b) => a.order - b.order);
      const remaining = sortedTiles.filter((t) => t.id !== effectiveTileId);
      remaining.push({ id: effectiveTileId } as any);
      onReorderTiles(remaining.map((t) => t.id));
    }

    setDraggedTileId(null);
    setDraggedFromSubGroupId(null);
  };

  const handleDragEnd = () => {
    setDraggedTileId(null);
    setDraggedFromSubGroupId(null);
  };

  const handleGroupDrop = (e: React.DragEvent) => {
    if (isDragDisabled) return;
    const payload = getDragPayload(e);
    if (payload?.type !== 'subgroup') return;
    const fromGroupId = payload.fromGroupId as string | undefined;
    const subGroupId = payload.subGroupId as string | undefined;
    if (!fromGroupId || !subGroupId || fromGroupId === group.id || !onMoveSubGroupAcrossGroups) return;
    onMoveSubGroupAcrossGroups(fromGroupId, group.id, subGroupId);
  };

  const handleEmptySubGroupDrop = (subGroupId: string) => async (e: React.DragEvent) => {
    if (isDragDisabled) return;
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
    if (isDragDisabled) {
      e.preventDefault();
      return;
    }
    setDraggedSubGroupId(subGroupId);
    e.dataTransfer.setData('application/json', JSON.stringify({
      type: 'subgroup',
      subGroupId,
      fromGroupId: group.id,
    }));
    e.dataTransfer.effectAllowed = 'move';
    e.stopPropagation();
  };

  const createSubGroupDragOver = () => (e: React.DragEvent) => {
    if (isDragDisabled) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
  };

  const createSubGroupDrop = (targetSubGroupId: string) => (e: React.DragEvent) => {
    if (isDragDisabled) return;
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
    <div className="tile-group" onDragOver={isDragDisabled ? undefined : handleDragOver} onDrop={isDragDisabled ? undefined : handleGroupDrop}>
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
                if (isDragDisabled) return;
                e.preventDefault();
                e.stopPropagation();
                const payload = getDragPayload(e);
                if (payload?.type === 'subgroup' && onMoveSubGroupAcrossGroups) {
                  const fromGroupId = payload.fromGroupId as string | undefined;
                  const subGroupId = payload.subGroupId as string | undefined;
                  if (fromGroupId && subGroupId && fromGroupId !== group.id) {
                    onMoveSubGroupAcrossGroups(fromGroupId, group.id, subGroupId);
                  }
                  return;
                }

                const effectiveTileId = draggedTileId || payload?.tileId;
                const effectiveFromSubGroupId = draggedFromSubGroupId ?? payload?.fromSubGroupId ?? null;
                const effectiveFromGroupId = payload?.fromGroupId as string | undefined;
                if (effectiveTileId && effectiveFromSubGroupId !== subGroup.id && onMoveTile) {
                  if (effectiveFromGroupId && effectiveFromGroupId !== group.id && onMoveTileAcrossGroups) {
                    onMoveTileAcrossGroups(effectiveFromGroupId, group.id, effectiveTileId, effectiveFromSubGroupId, subGroup.id);
                  } else {
                    onMoveTile(effectiveTileId, effectiveFromSubGroupId, subGroup.id);
                  }
                  setDraggedTileId(null);
                  setDraggedFromSubGroupId(null);
                }
              };

              const handleSubGroupDragOver = (e: React.DragEvent) => {
                if (isDragDisabled) return;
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
                      isDragDisabled={isDragDisabled}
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
            onDragOver={isDragDisabled ? undefined : handleDragOver}
            onDrop={isDragDisabled ? undefined : handleUngroupedDrop}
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
                  isDragDisabled={isDragDisabled}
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
