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
  onReorderTiles?: (tileIds: string[]) => void;
  onDragStart?: (tileId: string) => (e: React.DragEvent) => void;
  onDrop?: (targetTileId: string) => (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  isDragging?: string | null;
  onSubGroupDragStart?: (e: React.DragEvent) => void;
  onSubGroupDragOver?: (e: React.DragEvent) => void;
  onSubGroupDrop?: (e: React.DragEvent) => void;
  onSubGroupDragEnd?: (e: React.DragEvent) => void;
  isSubGroupDragging?: boolean;
}

function SubGroup({
  subGroup,
  onEditTile,
  onDeleteTile,
  onAddTile,
  onEditSubGroup,
  onDeleteSubGroup,
  onDragStart,
  onDrop,
  onDragEnd,
  isDragging,
  onSubGroupDragStart,
  onSubGroupDragOver,
  onSubGroupDrop,
  onSubGroupDragEnd,
  isSubGroupDragging,
}: SubGroupProps) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const menuItems: MenuItem[] = [];
  if (onAddTile) {
    menuItems.push({ label: 'Add Bookmark', icon: '➕', onClick: onAddTile });
  }
  if (onEditSubGroup) {
    menuItems.push({ label: 'Edit Sub-Group', icon: '✏️', onClick: onEditSubGroup });
  }
  if (onDeleteSubGroup) {
    menuItems.push({ label: 'Delete Sub-Group', icon: '🗑️', onClick: onDeleteSubGroup, danger: true });
  }

  return (
    <div
      className={`sub-group ${isSubGroupDragging ? 'dragging' : ''}`}
      draggable={true}
      onDragStart={onSubGroupDragStart}
      onDragOver={onSubGroupDragOver}
      onDrop={onSubGroupDrop}
      onDragEnd={onSubGroupDragEnd}
    >
      <div className="sub-group-header">
        <h3 className="sub-group-title">{subGroup.name}</h3>
        {menuItems.length > 0 && (
          <div className="sub-group-actions">
            <DropdownMenu items={menuItems} />
          </div>
        )}
      </div>
      <div className="sub-group-tiles">
        {subGroup.tiles.length === 0 ? (
          <div className="empty-sub-group">No bookmarks yet.</div>
        ) : (
          subGroup.tiles
            .sort((a, b) => a.order - b.order)
            .map((tile) => (
              <Tile
                key={tile.id}
                tile={tile}
                onEdit={onEditTile ? () => onEditTile(tile.id) : undefined}
                onDelete={onDeleteTile ? () => onDeleteTile(tile.id) : undefined}
                onDragStart={onDragStart ? onDragStart(tile.id) : undefined}
                onDragOver={handleDragOver}
                onDrop={onDrop ? onDrop(tile.id) : undefined}
                onDragEnd={onDragEnd}
                isDragging={isDragging === tile.id}
              />
            ))
        )}
      </div>
    </div>
  );
}

export default SubGroup;
