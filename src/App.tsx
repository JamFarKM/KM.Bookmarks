import { useState, useEffect } from 'react';
import { BookmarkData } from './types';
import {
  loadData,
  addGroup,
  updateGroup,
  deleteGroup,
  addTile,
  updateTile,
  deleteTile,
  reorderTiles,
  reorderGroups,
  addSubGroup,
  updateSubGroup,
  deleteSubGroup,
  addTileToSubGroup,
  updateTileInSubGroup,
  deleteTileFromSubGroup,
  reorderTilesInSubGroup,
  reorderSubGroups,
  moveTile,
  exportData,
  importData,
  addTab,
  updateTab,
  deleteTab,
  setActiveTab,
} from './storage';
import TileGroup from './components/TileGroup';
import TileModal from './components/TileModal';
import GroupModal from './components/GroupModal';
import SubGroupModal from './components/SubGroupModal';
import TabBar from './components/TabBar';
import './App.css';

function App() {
  const [data, setData] = useState<BookmarkData>({ tabs: [] });
  const [loading, setLoading] = useState(true);

  // Modal states
  const [groupModal, setGroupModal] = useState<{ isOpen: boolean; mode: 'add' | 'edit'; groupId?: string; initialName?: string }>({
    isOpen: false,
    mode: 'add',
  });

  const [tileModal, setTileModal] = useState<{
    isOpen: boolean;
    mode: 'add' | 'edit';
    groupId?: string;
    subGroupId?: string;
    tileId?: string;
    initialTitle?: string;
    initialUrl?: string;
    initialColor?: string;
  }>({
    isOpen: false,
    mode: 'add',
  });

  const [subGroupModal, setSubGroupModal] = useState<{
    isOpen: boolean;
    mode: 'add' | 'edit';
    groupId?: string;
    subGroupId?: string;
    initialName?: string;
  }>({
    isOpen: false,
    mode: 'add',
  });

  const refreshData = async () => {
    const loadedData = await loadData();
    setData(loadedData);
  };

  useEffect(() => {
    refreshData().then(() => setLoading(false));
  }, []);

  // Group handlers
  const handleAddGroup = () => {
    setGroupModal({ isOpen: true, mode: 'add' });
  };

  const handleEditGroup = (groupId: string) => {
    const activeTab = data.tabs.find((t) => t.id === data.activeTabId);
    const group = activeTab?.groups.find((g) => g.id === groupId);
    if (group) {
      setGroupModal({ isOpen: true, mode: 'edit', groupId, initialName: group.name });
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (confirm('Are you sure you want to delete this group and all its bookmarks?')) {
      await deleteGroup(groupId);
      await refreshData();
    }
  };

  const handleSaveGroup = async (name: string) => {
    if (groupModal.mode === 'add' && data.activeTabId) {
      await addGroup(data.activeTabId, name);
    } else if (groupModal.groupId) {
      await updateGroup(groupModal.groupId, { name });
    }
    await refreshData();
  };

  // Tile handlers
  const handleAddTile = (groupId: string) => {
    setTileModal({ isOpen: true, mode: 'add', groupId });
  };

  const handleEditTile = (groupId: string, tileId: string, subGroupId?: string) => {
    const activeTab = data.tabs.find((t) => t.id === data.activeTabId);
    const group = activeTab?.groups.find((g) => g.id === groupId);
    let tile;

    if (subGroupId) {
      const subGroup = group?.subGroups?.find((sg) => sg.id === subGroupId);
      tile = subGroup?.tiles.find((t) => t.id === tileId);
    } else {
      tile = group?.tiles.find((t) => t.id === tileId);
    }

    if (tile) {
      setTileModal({
        isOpen: true,
        mode: 'edit',
        groupId,
        subGroupId,
        tileId,
        initialTitle: tile.title,
        initialUrl: tile.url,
        initialColor: tile.color,
      });
    }
  };

  const handleDeleteTile = async (groupId: string, tileId: string, subGroupId?: string) => {
    if (confirm('Are you sure you want to delete this bookmark?')) {
      if (subGroupId) {
        await deleteTileFromSubGroup(groupId, subGroupId, tileId);
      } else {
        await deleteTile(groupId, tileId);
      }
      await refreshData();
    }
  };

  const handleSaveTile = async (title: string, url: string, color?: string) => {
    if (tileModal.mode === 'add') {
      if (tileModal.subGroupId && tileModal.groupId) {
        await addTileToSubGroup(tileModal.groupId, tileModal.subGroupId, title, url, color);
      } else if (tileModal.groupId) {
        await addTile(tileModal.groupId, title, url, color);
      }
    } else if (tileModal.mode === 'edit' && tileModal.groupId && tileModal.tileId) {
      if (tileModal.subGroupId) {
        await updateTileInSubGroup(tileModal.groupId, tileModal.subGroupId, tileModal.tileId, { title, url, color });
      } else {
        await updateTile(tileModal.groupId, tileModal.tileId, { title, url, color });
      }
    }
    await refreshData();
  };

  const handleReorderTiles = async (groupId: string, tileIds: string[]) => {
    await reorderTiles(groupId, tileIds);
    await refreshData();
  };

  const handleMoveGroupUp = async (groupId: string) => {
    if (!data.activeTabId) return;
    const activeTab = data.tabs.find((t) => t.id === data.activeTabId);
    if (!activeTab) return;

    const sortedGroups = [...activeTab.groups].sort((a, b) => a.order - b.order);
    const index = sortedGroups.findIndex((g) => g.id === groupId);
    if (index > 0) {
      const newGroups = [...sortedGroups];
      [newGroups[index - 1], newGroups[index]] = [newGroups[index], newGroups[index - 1]];
      await reorderGroups(data.activeTabId, newGroups.map((g) => g.id));
      await refreshData();
    }
  };

  const handleMoveGroupDown = async (groupId: string) => {
    if (!data.activeTabId) return;
    const activeTab = data.tabs.find((t) => t.id === data.activeTabId);
    if (!activeTab) return;

    const sortedGroups = [...activeTab.groups].sort((a, b) => a.order - b.order);
    const index = sortedGroups.findIndex((g) => g.id === groupId);
    if (index < sortedGroups.length - 1) {
      const newGroups = [...sortedGroups];
      [newGroups[index], newGroups[index + 1]] = [newGroups[index + 1], newGroups[index]];
      await reorderGroups(data.activeTabId, newGroups.map((g) => g.id));
      await refreshData();
    }
  };

  // Sub-group handlers
  const handleAddSubGroup = (groupId: string) => {
    setSubGroupModal({ isOpen: true, mode: 'add', groupId });
  };

  const handleEditSubGroup = (groupId: string, subGroupId: string) => {
    const activeTab = data.tabs.find((t) => t.id === data.activeTabId);
    const group = activeTab?.groups.find((g) => g.id === groupId);
    const subGroup = group?.subGroups?.find((sg) => sg.id === subGroupId);
    if (subGroup) {
      setSubGroupModal({ isOpen: true, mode: 'edit', groupId, subGroupId, initialName: subGroup.name });
    }
  };

  const handleDeleteSubGroup = async (groupId: string, subGroupId: string) => {
    if (confirm('Are you sure you want to delete this sub-group and all its bookmarks?')) {
      await deleteSubGroup(groupId, subGroupId);
      await refreshData();
    }
  };

  const handleSaveSubGroup = async (name: string) => {
    if (subGroupModal.mode === 'add' && subGroupModal.groupId) {
      await addSubGroup(subGroupModal.groupId, name);
    } else if (subGroupModal.mode === 'edit' && subGroupModal.groupId && subGroupModal.subGroupId) {
      await updateSubGroup(subGroupModal.groupId, subGroupModal.subGroupId, { name });
    }
    await refreshData();
  };

  const handleAddTileToSubGroup = (groupId: string, subGroupId: string) => {
    setTileModal({ isOpen: true, mode: 'add', groupId, subGroupId });
  };

  const handleReorderTilesInSubGroup = async (groupId: string, subGroupId: string, tileIds: string[]) => {
    await reorderTilesInSubGroup(groupId, subGroupId, tileIds);
    await refreshData();
  };

  const handleReorderSubGroups = async (groupId: string, subGroupIds: string[]) => {
    await reorderSubGroups(groupId, subGroupIds);
    await refreshData();
  };

  const handleMoveTile = async (groupId: string, tileId: string, fromSubGroupId: string | null, toSubGroupId: string | null) => {
    await moveTile(groupId, groupId, tileId, fromSubGroupId || undefined, toSubGroupId || undefined);
    await refreshData();
  };

  const handleExport = async () => {
    const jsonData = await exportData();
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookmark-tiles-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const jsonString = event.target?.result as string;
            await importData(jsonString);
            await refreshData();
            alert('Data imported successfully!');
          } catch (error) {
            alert('Failed to import data. Please check the file format.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  // Tab handlers
  const handleTabClick = async (tabId: string) => {
    await setActiveTab(tabId);
    await refreshData();
  };

  const handleAddTab = async () => {
    const name = prompt('Enter tab name:');
    if (name && name.trim()) {
      const newTab = await addTab(name.trim());
      await setActiveTab(newTab.id);
      await refreshData();
    }
  };

  const handleRenameTab = async (tabId: string, newName: string) => {
    await updateTab(tabId, { name: newName });
    await refreshData();
  };

  const handleDeleteTab = async (tabId: string) => {
    if (data.tabs.length <= 1) {
      alert('Cannot delete the last tab!');
      return;
    }
    await deleteTab(tabId);
    await refreshData();
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const activeTab = data.tabs.find((t) => t.id === data.activeTabId);
  const activeGroups = activeTab?.groups || [];

  return (
    <div className="app">
      <TabBar
        tabs={data.tabs}
        activeTabId={data.activeTabId}
        onTabClick={handleTabClick}
        onAddTab={handleAddTab}
        onRenameTab={handleRenameTab}
        onDeleteTab={handleDeleteTab}
        onAddGroup={handleAddGroup}
        onImport={handleImport}
        onExport={handleExport}
      />

      <div className="app-content">
        {activeGroups.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'white', fontSize: '18px', marginTop: '60px' }}>
            No groups yet. Click "Add Group" to get started!
          </div>
        ) : (
          activeGroups
            .sort((a, b) => a.order - b.order)
            .map((group, index, sortedGroups) => (
              <TileGroup
                key={group.id}
                group={group}
                onAddTile={() => handleAddTile(group.id)}
                onEditGroup={() => handleEditGroup(group.id)}
                onDeleteGroup={() => handleDeleteGroup(group.id)}
                onEditTile={(tileId, subGroupId) => handleEditTile(group.id, tileId, subGroupId)}
                onDeleteTile={(tileId, subGroupId) => handleDeleteTile(group.id, tileId, subGroupId)}
                onReorderTiles={(tileIds) => handleReorderTiles(group.id, tileIds)}
                onMoveUp={() => handleMoveGroupUp(group.id)}
                onMoveDown={() => handleMoveGroupDown(group.id)}
                isFirst={index === 0}
                isLast={index === sortedGroups.length - 1}
                onAddSubGroup={() => handleAddSubGroup(group.id)}
                onEditSubGroup={(subGroupId) => handleEditSubGroup(group.id, subGroupId)}
                onDeleteSubGroup={(subGroupId) => handleDeleteSubGroup(group.id, subGroupId)}
                onAddTileToSubGroup={(subGroupId) => handleAddTileToSubGroup(group.id, subGroupId)}
                onReorderTilesInSubGroup={(subGroupId, tileIds) => handleReorderTilesInSubGroup(group.id, subGroupId, tileIds)}
                onReorderSubGroups={(subGroupIds) => handleReorderSubGroups(group.id, subGroupIds)}
                onMoveTile={(tileId, fromSubGroupId, toSubGroupId) => handleMoveTile(group.id, tileId, fromSubGroupId, toSubGroupId)}
              />
            ))
        )}
      </div>

      <GroupModal
        isOpen={groupModal.isOpen}
        onClose={() => setGroupModal({ isOpen: false, mode: 'add' })}
        onSave={handleSaveGroup}
        initialName={groupModal.initialName}
        mode={groupModal.mode}
      />

      <SubGroupModal
        isOpen={subGroupModal.isOpen}
        onClose={() => setSubGroupModal({ isOpen: false, mode: 'add' })}
        onSave={handleSaveSubGroup}
        initialName={subGroupModal.initialName}
        mode={subGroupModal.mode}
      />

      <TileModal
        isOpen={tileModal.isOpen}
        onClose={() => setTileModal({ isOpen: false, mode: 'add' })}
        onSave={handleSaveTile}
        initialTitle={tileModal.initialTitle}
        initialUrl={tileModal.initialUrl}
        initialColor={tileModal.initialColor}
        mode={tileModal.mode}
      />
    </div>
  );
}

export default App;
