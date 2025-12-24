import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './DropdownMenu.css';

export interface MenuItem {
  label: string;
  onClick: () => void;
  icon?: string;
  danger?: boolean;
}

interface DropdownMenuProps {
  items: MenuItem[];
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  position?: { top: number; left: number };
  hideTrigger?: boolean;
  triggerLabel?: string;
}

function DropdownMenu({ items, isOpen, onOpenChange, position, hideTrigger, triggerLabel }: DropdownMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [internalPosition, setInternalPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isControlled = typeof isOpen === 'boolean';
  const menuOpen = isControlled ? isOpen : internalOpen;
  const setMenuOpen = isControlled ? onOpenChange || (() => {}) : setInternalOpen;
  const menuPosition = position || internalPosition;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        (!triggerRef.current || !triggerRef.current.contains(event.target as Node))
      ) {
        setMenuOpen(false);
      }
    }

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen, setMenuOpen]);

  useEffect(() => {
    if (menuOpen && triggerRef.current && !position) {
      const rect = triggerRef.current.getBoundingClientRect();
      setInternalPosition({
        top: rect.bottom + 4,
        left: rect.right - 160, // 160px is min-width of dropdown
      });
    }
  }, [menuOpen, position]);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(!menuOpen);
  };

  const handleItemClick = (item: MenuItem) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    item.onClick();
    setMenuOpen(false);
  };

  return (
    <>
      {!hideTrigger && (
        <div className="dropdown-menu">
          <button
            ref={triggerRef}
            className="dropdown-trigger"
            onClick={handleToggle}
            title="More options"
          >
            {triggerLabel || '...'}
          </button>
        </div>
      )}
      {menuOpen &&
        createPortal(
          <div
            ref={menuRef}
            className="dropdown-content dropdown-portal"
            style={{
              position: 'fixed',
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
            }}
          >
            {items.map((item, index) => (
              <button
                key={index}
                className={`dropdown-item ${item.danger ? 'dropdown-item-danger' : ''}`}
                onClick={handleItemClick(item)}
              >
                {item.icon && <span className="dropdown-item-icon">{item.icon}</span>}
                <span className="dropdown-item-label">{item.label}</span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}

export default DropdownMenu;
