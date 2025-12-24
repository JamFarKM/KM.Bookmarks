import { useState } from 'react';
import { SubGroup as SubGroupType } from '../types';
import Tile from './Tile';
import DropdownMenu, { MenuItem } from './DropdownMenu';
import './SubGroup.css';

interface SubGroupProps {
  groupId: string;
  subGroup: SubGroupType;
  onEditTile?: (tileId: string) => void;
  onDeleteTile?: (tileId: string) => void;
  onAddTile?: () => void;
  onEditSubGroup?: () => void;
  onDeleteSubGroup?: () => void;
  onSetTitleLink?: () => void;
  onReorderTiles?: (tileIds: string[]) => void;
  onDragStart?: (tileId: string) => (e: React.DragEvent) => void;
  onDrop?: (targetTileId: string) => (e: React.DragEvent) => void;
  onDropEmpty?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  isDragging?: string | null;
  onSubGroupDragStart?: (e: React.DragEvent) => void;
  onSubGroupDragOver?: (e: React.DragEvent) => void;
  onSubGroupDrop?: (e: React.DragEvent) => void;
  onSubGroupDragEnd?: (e: React.DragEvent) => void;
  isSubGroupDragging?: boolean;
  isDragDisabled?: boolean;
}

function SubGroup({
  subGroup,
  onEditTile,
  onDeleteTile,
  onAddTile,
  onEditSubGroup,
  onDeleteSubGroup,
  onSetTitleLink,
  onDragStart,
  onDrop,
  onDropEmpty,
  onDragEnd,
  isDragging,
  onSubGroupDragStart,
  onSubGroupDragOver,
  onSubGroupDrop,
  onSubGroupDragEnd,
  isSubGroupDragging,
  isDragDisabled,
}: SubGroupProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const menuItems: MenuItem[] = [];
  if (onAddTile) {
    menuItems.push({ label: 'Add Bookmark', onClick: onAddTile });
  }
  if (onEditSubGroup) {
    menuItems.push({ label: 'Edit Sub-Group', onClick: onEditSubGroup });
  }
  if (onSetTitleLink) {
    menuItems.push({ label: 'Set Title Link', onClick: onSetTitleLink });
  }
  if (onDeleteSubGroup) {
    menuItems.push({ label: 'Delete Sub-Group', onClick: onDeleteSubGroup, danger: true });
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    if (menuItems.length === 0) return;
    e.preventDefault();
    e.stopPropagation();
    setMenuPosition({ top: e.clientY, left: e.clientX });
    setMenuOpen(true);
  };

  return (
    <div
      className={`sub-group ${isSubGroupDragging ? 'dragging' : ''} ${isDragDisabled ? 'drag-disabled' : ''}`}
      draggable={!isDragDisabled}
      onDragStart={isDragDisabled ? undefined : onSubGroupDragStart}
      onDragOver={isDragDisabled ? undefined : onSubGroupDragOver}
      onDrop={isDragDisabled ? undefined : onSubGroupDrop}
      onDragEnd={isDragDisabled ? undefined : onSubGroupDragEnd}
      onContextMenu={handleContextMenu}
    >
      <div className="sub-group-header">
        <h3 className="sub-group-title">
          {subGroup.linkUrl ? (
            <a
              className="sub-group-title-link"
              href={subGroup.linkUrl}
              onClick={(e) => e.stopPropagation()}
            >
              {subGroup.name}
            </a>
          ) : (
            subGroup.name
          )}
        </h3>
        {menuItems.length > 0 && (
          <DropdownMenu
            items={menuItems}
            isOpen={menuOpen}
            onOpenChange={setMenuOpen}
            position={menuPosition}
            hideTrigger
          />
        )}
      </div>
      <div className="sub-group-tiles">
        {subGroup.tiles.length === 0 ? (
          <div
            className="empty-sub-group"
            onDragOver={isDragDisabled ? undefined : handleDragOver}
            onDrop={isDragDisabled ? undefined : onDropEmpty}
          >
            No bookmarks yet.
          </div>
        ) : (
          subGroup.tiles
            .sort((a, b) => a.order - b.order)
            .map((tile) => (
              <Tile
                key={tile.id}
                tile={tile}
                onEdit={onEditTile ? () => onEditTile(tile.id) : undefined}
                onDelete={onDeleteTile ? () => onDeleteTile(tile.id) : undefined}
                onDragStart={isDragDisabled ? undefined : onDragStart ? onDragStart(tile.id) : undefined}
                onDragOver={isDragDisabled ? undefined : handleDragOver}
                onDrop={isDragDisabled ? undefined : onDrop ? onDrop(tile.id) : undefined}
                onDragEnd={isDragDisabled ? undefined : onDragEnd}
                isDragging={isDragging === tile.id}
                isDragDisabled={isDragDisabled}
              />
            ))
        )}
      </div>
    </div>
  );
}

export default SubGroup;
