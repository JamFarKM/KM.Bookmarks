import React, { useState } from 'react';
import { Tab } from '../types';
import DropdownMenu, { MenuItem } from './DropdownMenu';
import './TabBar.css';

interface TabBarProps {
  tabs: Tab[];
  activeTabId?: string;
  onTabClick: (tabId: string) => void;
  onAddTab: () => void;
  onRenameTab: (tabId: string, newName: string) => void;
  onDeleteTab: (tabId: string) => void;
  onAddGroup: () => void;
  onImport: () => void;
  onImportChrome: () => void;
  onExport: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  isSearchActive: boolean;
}

const TabBar: React.FC<TabBarProps> = ({
  tabs,
  activeTabId,
  onTabClick,
  onAddTab,
  onRenameTab,
  onDeleteTab,
  onAddGroup,
  onImport,
  onImportChrome,
  onExport,
  isDarkMode,
  onToggleTheme,
  isSearchActive,
}) => {
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [contextMenuTabId, setContextMenuTabId] = useState<string | null>(null);
  const [contextMenuPosition, setContextMenuPosition] = useState({ top: 0, left: 0 });

  const handleRenameClick = (tab: Tab) => {
    setEditingTabId(tab.id);
    setEditingName(tab.name);
    setContextMenuTabId(null);
  };

  const handleRenameSubmit = (tabId: string) => {
    if (editingName.trim()) {
      onRenameTab(tabId, editingName.trim());
    }
    setEditingTabId(null);
    setEditingName('');
  };

  const handleRenameCancel = () => {
    setEditingTabId(null);
    setEditingName('');
  };

  const handleDeleteClick = (tabId: string, tabName: string) => {
    if (confirm(`Are you sure you want to delete the tab "${tabName}"?`)) {
      onDeleteTab(tabId);
    }
    setContextMenuTabId(null);
  };

  const handleTabContextMenu = (tab: Tab) => (e: React.MouseEvent) => {
    if (isSearchActive) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    setContextMenuPosition({ top: e.clientY, left: e.clientX });
    setContextMenuTabId(tab.id);
  };

  const handleTabClick = (tabId: string) => {
    if (isSearchActive) {
      return;
    }
    setContextMenuTabId(null);
    onTabClick(tabId);
  };

  const handleMenuOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setContextMenuTabId(null);
    }
  };

  return (
    <div className="tab-bar">
      <div className="tab-list">
        {tabs
          .sort((a, b) => a.order - b.order)
          .map((tab) => {
            const menuItems: MenuItem[] = [
              { label: 'Rename', onClick: () => handleRenameClick(tab) },
              { label: 'Delete', onClick: () => handleDeleteClick(tab.id, tab.name), danger: true },
            ];

            return (
              <div
                key={tab.id}
                className={`tab ${tab.id === activeTabId ? 'active' : ''} ${isSearchActive ? 'tab-disabled' : ''}`}
                onClick={() => handleTabClick(tab.id)}
                onContextMenu={editingTabId || isSearchActive ? undefined : handleTabContextMenu(tab)}
                aria-disabled={isSearchActive}
              >
                {editingTabId === tab.id ? (
                  <input
                    type="text"
                    className="tab-rename-input"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleRenameSubmit(tab.id);
                      } else if (e.key === 'Escape') {
                        handleRenameCancel();
                      }
                    }}
                    onBlur={() => handleRenameSubmit(tab.id)}
                    autoFocus
                  />
                ) : (
                  <>
                    <span className="tab-name">
                      {tab.name}
                    </span>
                    {contextMenuTabId === tab.id && (
                      <DropdownMenu
                        items={menuItems}
                        isOpen
                        onOpenChange={handleMenuOpenChange}
                        position={contextMenuPosition}
                        hideTrigger
                      />
                    )}
                  </>
                )}
              </div>
            );
          })}
        <button className="add-tab-button" onClick={onAddTab}>
          + New Tab
        </button>
      </div>
      <div className="tab-bar-actions">
        <button className="tab-bar-btn" onClick={onToggleTheme}>
          {isDarkMode ? 'Light mode' : 'Dark mode'}
        </button>
        <DropdownMenu
          items={[
            { label: 'Import JSON', onClick: onImport },
            { label: 'Import Chrome Bookmarks', onClick: onImportChrome },
          ]}
          triggerLabel="Import"
        />
        <button className="tab-bar-btn" onClick={onExport}>
          Export
        </button>
        <button className="tab-bar-btn primary" onClick={onAddGroup}>
          Add Group
        </button>
      </div>
    </div>
  );
};

export default TabBar;
