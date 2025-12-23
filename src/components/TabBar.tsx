import React, { useState } from 'react';
import { Tab } from '../types';
import DropdownMenu from './DropdownMenu';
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
  onExport: () => void;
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
  onExport,
}) => {
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleRenameClick = (tab: Tab) => {
    setEditingTabId(tab.id);
    setEditingName(tab.name);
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
  };

  return (
    <div className="tab-bar">
      <div className="tab-list">
        {tabs
          .sort((a, b) => a.order - b.order)
          .map((tab) => (
            <div
              key={tab.id}
              className={`tab ${tab.id === activeTabId ? 'active' : ''}`}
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
                  <span
                    className="tab-name"
                    onClick={() => onTabClick(tab.id)}
                  >
                    {tab.name}
                  </span>
                  <div className="tab-actions">
                    <DropdownMenu
                      items={[
                        {
                          label: 'Rename',
                          onClick: () => handleRenameClick(tab),
                          icon: '✏️',
                        },
                        {
                          label: 'Delete',
                          onClick: () => handleDeleteClick(tab.id, tab.name),
                          icon: '🗑️',
                          danger: true,
                        },
                      ]}
                    />
                  </div>
                </>
              )}
            </div>
          ))}
        <button className="add-tab-button" onClick={onAddTab}>
          + New Tab
        </button>
      </div>
      <div className="tab-bar-actions">
        <button className="tab-bar-btn" onClick={onImport}>
          📥 Import
        </button>
        <button className="tab-bar-btn" onClick={onExport}>
          📤 Export
        </button>
        <button className="tab-bar-btn primary" onClick={onAddGroup}>
          ➕ Add Group
        </button>
      </div>
    </div>
  );
};

export default TabBar;
