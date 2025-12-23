import { Tile as TileType } from '../types';
import DropdownMenu, { MenuItem } from './DropdownMenu';
import './Tile.css';

interface TileProps {
  tile: TileType;
  onEdit?: () => void;
  onDelete?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  isDragging?: boolean;
}

function Tile({ tile, onEdit, onDelete, onDragStart, onDragOver, onDrop, onDragEnd, isDragging }: TileProps) {
  const handleClick = (e: React.MouseEvent) => {
    // Allow normal link behavior unless clicking edit/delete buttons
    if ((e.target as HTMLElement).closest('.tile-actions')) {
      e.preventDefault();
    }
  };

  const tileColor = tile.color || '#2196F3';

  const menuItems: MenuItem[] = [];
  if (onEdit) {
    menuItems.push({ label: 'Edit', icon: '✏️', onClick: onEdit });
  }
  if (onDelete) {
    menuItems.push({ label: 'Delete', icon: '🗑️', onClick: onDelete, danger: true });
  }

  return (
    <a
      href={tile.url}
      className={`tile ${isDragging ? 'dragging' : ''}`}
      onClick={handleClick}
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      style={{
        borderLeft: `4px solid ${tileColor}`,
        background: `linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)`,
      }}
    >
      <div className="tile-content">
        <div className="tile-title">{tile.title}</div>
      </div>
      {menuItems.length > 0 && (
        <div className="tile-actions">
          <DropdownMenu items={menuItems} />
        </div>
      )}
    </a>
  );
}

export default Tile;
