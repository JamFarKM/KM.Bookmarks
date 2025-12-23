import { useState } from 'react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  const handleClick = (e: React.MouseEvent) => {
    // Allow normal link behavior unless clicking edit/delete buttons
    if ((e.target as HTMLElement).closest('.tile-actions')) {
      e.preventDefault();
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    onDragStart?.(e);
  };

  const tileColor = tile.color || '#7aa2f7';

  const menuItems: MenuItem[] = [];
  if (onEdit) {
    menuItems.push({ label: 'Edit', onClick: onEdit });
  }
  if (onDelete) {
    menuItems.push({ label: 'Delete', onClick: onDelete, danger: true });
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    if (menuItems.length === 0) return;
    e.preventDefault();
    e.stopPropagation();
    setMenuPosition({ top: e.clientY, left: e.clientX });
    setMenuOpen(true);
  };

  return (
    <>
      <a
        href={tile.url}
        className={`tile ${isDragging ? 'dragging' : ''}`}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        draggable
        onDragStart={handleDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
        style={{
          ['--tile-color' as any]: tileColor,
        }}
      >
        <div className="tile-content">
          <div className="tile-title">{tile.title}</div>
        </div>
      </a>
      {menuItems.length > 0 && (
        <DropdownMenu
          items={menuItems}
          isOpen={menuOpen}
          onOpenChange={setMenuOpen}
          position={menuPosition}
          hideTrigger
        />
      )}
    </>
  );
}

export default Tile;
