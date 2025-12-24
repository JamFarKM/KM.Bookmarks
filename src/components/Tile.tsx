import { useMemo, useState } from 'react';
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
  isDragDisabled?: boolean;
}

function Tile({ tile, onEdit, onDelete, onDragStart, onDragOver, onDrop, onDragEnd, isDragging, isDragDisabled }: TileProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  const handleClick = (e: React.MouseEvent) => {
    // Allow normal link behavior unless clicking edit/delete buttons
    if ((e.target as HTMLElement).closest('.tile-actions')) {
      e.preventDefault();
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    if (isDragDisabled) {
      e.preventDefault();
      return;
    }
    e.stopPropagation();
    onDragStart?.(e);
  };

  const tileColor = tile.color || '#7aa2f7';
  const tileColorDark = useMemo(() => {
    const normalize = (value: string) => {
      const hex = value.startsWith('#') ? value.slice(1) : value;
      if (hex.length === 3) {
        return hex.split('').map((c) => c + c).join('');
      }
      return hex;
    };
    const hex = normalize(tileColor);
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
      return tileColor;
    }
    const base = {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
    const cool = { r: 40, g: 70, b: 130 };
    const luminance = (0.2126 * base.r + 0.7152 * base.g + 0.0722 * base.b) / 255;
    const mix = Math.min(0.3, 0.2 + Math.max(0, luminance - 0.5) * 0.4);
    const r = Math.round(base.r * (1 - mix) + cool.r * mix);
    const g = Math.round(base.g * (1 - mix) + cool.g * mix);
    const b = Math.round(base.b * (1 - mix) + cool.b * mix);
    return `rgb(${r}, ${g}, ${b})`;
  }, [tileColor]);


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
        className={`tile ${isDragging ? 'dragging' : ''} ${isDragDisabled ? 'drag-disabled' : ''}`}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        draggable={!isDragDisabled}
        onDragStart={handleDragStart}
        onDragOver={isDragDisabled ? undefined : onDragOver}
        onDrop={isDragDisabled ? undefined : onDrop}
        onDragEnd={isDragDisabled ? undefined : onDragEnd}
      style={{
        ['--tile-color' as any]: tileColor,
        ['--tile-color-dark' as any]: tileColorDark,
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
