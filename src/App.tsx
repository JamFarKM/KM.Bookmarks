import { useState, useEffect, useMemo, useRef, useLayoutEffect } from 'react';
import { BookmarkData, BookmarkNode, Group, SubGroup, Tile } from './types';
import {
  loadData,
  saveData,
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
  moveSubGroup,
  exportData,
  importData,
  addTab,
  updateTab,
  deleteTab,
  setActiveTab,
  generateId,
} from './storage';
import TileGroup from './components/TileGroup';
import TileModal from './components/TileModal';
import GroupModal from './components/GroupModal';
import SubGroupModal from './components/SubGroupModal';
import TabBar from './components/TabBar';
import BookmarkImportModal from './components/BookmarkImportModal';
import AddCurrentTabModal from './components/AddCurrentTabModal';
import ShortcutsModal from './components/ShortcutsModal';
import './App.css';

function App() {
  const [data, setData] = useState<BookmarkData>({ tabs: [] });
  const [loading, setLoading] = useState(true);
  const [searchInputValue, setSearchInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const hasFocusedSearchRef = useRef(false);
  const shouldFocusSearchRef = useRef(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = window.localStorage.getItem('bookmarkTilesTheme');
    return saved === 'dark';
  });
  const [searchAnimate, setSearchAnimate] = useState(false);
  const [tabAnimate, setTabAnimate] = useState(false);
  const lastSearchSignatureRef = useRef<string>('');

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
    initialColor?: string;
  }>({
    isOpen: false,
    mode: 'add',
  });
  const [bookmarkImportModalOpen, setBookmarkImportModalOpen] = useState(false);
  const [addCurrentTabModalOpen, setAddCurrentTabModalOpen] = useState(false);
  const [addCurrentTabInfo, setAddCurrentTabInfo] = useState<{ title: string; url: string } | null>(null);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);

  const refreshData = async () => {
    const loadedData = await loadData();
    setData(loadedData);
  };

  useEffect(() => {
    refreshData().then(() => setLoading(false));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    shouldFocusSearchRef.current = params.get('focus') === '1';
    if (params.get('shortcuts') === '1') {
      setShortcutsModalOpen(true);
    }
  }, []);

  useLayoutEffect(() => {
    if (hasFocusedSearchRef.current) return;
    const input = searchInputRef.current;
    if (!input) return;
    input.focus();
    input.select();
    hasFocusedSearchRef.current = true;
  }, []);

  useEffect(() => {
    if (!shouldFocusSearchRef.current) return;
    const input = searchInputRef.current;
    if (!input) return;
    let attempts = 0;
    const interval = window.setInterval(() => {
      attempts += 1;
      input.focus();
      input.select();
      if (document.activeElement === input || attempts >= 10) {
        window.clearInterval(interval);
      }
    }, 120);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('theme-dark', isDarkMode);
    window.localStorage.setItem('bookmarkTilesTheme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key === 'V' && event.ctrlKey && event.shiftKey && !event.altKey && !event.metaKey) {
        event.preventDefault();
        if (!chrome?.tabs?.query) {
          return;
        }
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          const tab = tabs[0];
          if (!tab?.url) return;
          setAddCurrentTabInfo({
            title: tab.title || tab.url,
            url: tab.url,
          });
          setAddCurrentTabModalOpen(true);
        });
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    if (!chrome?.runtime?.onMessage) return;
    const listener = (message: any) => {
      if (message?.type !== 'open-add-current-tab') return;
      setAddCurrentTabInfo({
        title: message.tab?.title || '',
        url: message.tab?.url || '',
      });
      setAddCurrentTabModalOpen(true);
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInputValue);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [searchInputValue]);

  useEffect(() => {
    if (!data.activeTabId) return;
    setTabAnimate(true);
    const timer = window.setTimeout(() => setTabAnimate(false), 260);
    return () => window.clearTimeout(timer);
  }, [data.activeTabId]);

  // Group handlers
  const handleAddGroup = () => {
    setGroupModal({ isOpen: true, mode: 'add' });
  };

  const findGroupById = (groupId: string) => {
    for (const tab of data.tabs) {
      const group = tab.groups.find((g) => g.id === groupId);
      if (group) {
        return group;
      }
    }
    return undefined;
  };

  const handleEditGroup = (groupId: string) => {
    const group = findGroupById(groupId);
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
    const group = findGroupById(groupId);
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
    const group = findGroupById(groupId);
    const subGroup = group?.subGroups?.find((sg) => sg.id === subGroupId);
    if (subGroup) {
      const initialColor = subGroup.tiles.find((tile) => tile.color)?.color || '#7aa2f7';
      setSubGroupModal({ isOpen: true, mode: 'edit', groupId, subGroupId, initialName: subGroup.name, initialColor });
    }
  };

  const handleSetSubGroupLink = async (groupId: string, subGroupId: string) => {
    const group = findGroupById(groupId);
    const subGroup = group?.subGroups?.find((sg) => sg.id === subGroupId);
    if (!subGroup) return;

    const current = subGroup.linkUrl || '';
    const url = prompt('Enter a link for this subgroup title:', current);
    if (url === null) return;

    const trimmed = url.trim();
    await updateSubGroup(groupId, subGroupId, { linkUrl: trimmed || undefined });
    await refreshData();
  };

  const handleSaveSubGroup = async (name: string, color?: string) => {
    if (subGroupModal.mode === 'add' && subGroupModal.groupId) {
      await addSubGroup(subGroupModal.groupId, name);
      await refreshData();
      return;
    }

    if (subGroupModal.mode === 'edit' && subGroupModal.groupId && subGroupModal.subGroupId) {
      const loadedData = await loadData();
      for (const tab of loadedData.tabs) {
        const foundGroup = tab.groups.find((g) => g.id === subGroupModal.groupId);
        const foundSubGroup = foundGroup?.subGroups?.find((sg) => sg.id === subGroupModal.subGroupId);
        if (foundSubGroup) {
          foundSubGroup.name = name;
          if (typeof color !== 'undefined') {
            const trimmed = color.trim();
            const normalized = trimmed ? (trimmed.startsWith('#') ? trimmed : `#${trimmed}`) : '';
            const colorValue =
              normalized && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(normalized)
                ? normalized
                : undefined;
            foundSubGroup.tiles = foundSubGroup.tiles.map((tile) => ({
              ...tile,
              color: colorValue,
            }));
          }
          await saveData(loadedData);
          await refreshData();
          return;
        }
      }
    }
  };

  const handleDeleteSubGroup = async (groupId: string, subGroupId: string) => {
    if (confirm('Are you sure you want to delete this sub-group and all its bookmarks?')) {
      await deleteSubGroup(groupId, subGroupId);
      await refreshData();
    }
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

  const handleMoveTileAcrossGroups = async (
    fromGroupId: string,
    toGroupId: string,
    tileId: string,
    fromSubGroupId: string | null,
    toSubGroupId: string | null
  ) => {
    await moveTile(fromGroupId, toGroupId, tileId, fromSubGroupId || undefined, toSubGroupId || undefined);
    await refreshData();
  };

  const handleMoveSubGroupAcrossGroups = async (fromGroupId: string, toGroupId: string, subGroupId: string) => {
    await moveSubGroup(fromGroupId, toGroupId, subGroupId);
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

  const handleOpenChromeImport = () => {
    setBookmarkImportModalOpen(true);
  };

  const handleImportFromChrome = async (tree: BookmarkNode[], selectedIds: string[]) => {
    if (!data.activeTabId) return;

    const nodeMap = new Map<string, BookmarkNode>();
    const parentMap = new Map<string, string | null>();

    const walk = (nodes: BookmarkNode[], parentId: string | null) => {
      nodes.forEach((node) => {
        nodeMap.set(node.id, node);
        parentMap.set(node.id, parentId);
        if (node.children && node.children.length > 0) {
          walk(node.children, node.id);
        }
      });
    };

    walk(tree, null);

    const selectedSet = new Set(selectedIds);
    const selectedTopLevel = selectedIds.filter((id) => {
      let current = parentMap.get(id);
      while (current) {
        if (selectedSet.has(current)) return false;
        current = parentMap.get(current);
      }
      return true;
    });

    const getLabel = (node: BookmarkNode) => {
      const title = node.title?.trim();
      if (title) return title;
      if (node.url) return node.url;
      return 'Untitled';
    };

    const makeTiles = (nodes: BookmarkNode[]): Tile[] =>
      nodes
        .filter((node) => Boolean(node.url))
        .map((node, index) => ({
          id: generateId(),
          title: getLabel(node),
          url: node.url as string,
          order: index,
        }));

    const collectSubGroups = (folder: BookmarkNode, pathPrefix: string, subGroups: SubGroup[]) => {
      const childFolders = (folder.children || []).filter((child) => child.children && child.children.length > 0);
      childFolders.forEach((child) => {
        const namePart = getLabel(child);
        const pathName = pathPrefix ? `${pathPrefix} / ${namePart}` : namePart;
        const directBookmarks = (child.children || []).filter((item) => item.url);
        if (directBookmarks.length > 0) {
          subGroups.push({
            id: generateId(),
            name: pathName,
            order: subGroups.length,
            tiles: makeTiles(directBookmarks),
          });
        }
        collectSubGroups(child, pathName, subGroups);
      });
    };

    const groupsToAdd: Group[] = [];
    const looseBookmarks: BookmarkNode[] = [];

    selectedTopLevel.forEach((id) => {
      const node = nodeMap.get(id);
      if (!node) return;
      if (node.url) {
        looseBookmarks.push(node);
        return;
      }
      const directBookmarks = (node.children || []).filter((item) => item.url);
      const subGroups: SubGroup[] = [];
      collectSubGroups(node, '', subGroups);
      groupsToAdd.push({
        id: generateId(),
        name: getLabel(node),
        order: 0,
        tiles: makeTiles(directBookmarks),
        subGroups,
      });
    });

    if (looseBookmarks.length > 0) {
      groupsToAdd.push({
        id: generateId(),
        name: 'Imported Bookmarks',
        order: 0,
        tiles: makeTiles(looseBookmarks),
        subGroups: [],
      });
    }

    if (groupsToAdd.length === 0) return;

    const loadedData = await loadData();
    const tab = loadedData.tabs.find((t) => t.id === data.activeTabId);
    if (!tab) return;

    const baseOrder = tab.groups.length;
    groupsToAdd.forEach((group, index) => {
      group.order = baseOrder + index;
    });

    tab.groups.push(...groupsToAdd);
    await saveData(loadedData);
    await refreshData();
  };

  const handleAddCurrentTabBookmark = async (
    _tabId: string,
    groupId: string,
    subGroupId: string | null,
    info: { title: string; url: string }
  ) => {
    if (!groupId || !info.url) return;
    if (subGroupId) {
      await addTileToSubGroup(groupId, subGroupId, info.title, info.url);
    } else {
      await addTile(groupId, info.title, info.url);
    }
    await refreshData();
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

  const activeTab = data.tabs.find((t) => t.id === data.activeTabId);
  const activeGroups = activeTab?.groups || [];
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasAnyGroups = data.tabs.some((tab) => tab.groups.length > 0);

  const matchesText = (value: string | undefined) =>
    Boolean(value && value.toLowerCase().includes(normalizedQuery));

  const isDistanceOneOrLess = (left: string, right: string) => {
    if (left === right) return true;
    const a = left.toLowerCase();
    const b = right.toLowerCase();
    const aLen = a.length;
    const bLen = b.length;
    if (Math.abs(aLen - bLen) > 1) return false;
    if (aLen === 0 || bLen === 0) return Math.max(aLen, bLen) <= 1;

    let i = 0;
    let j = 0;
    let edits = 0;
    while (i < aLen && j < bLen) {
      if (a[i] === b[j]) {
        i += 1;
        j += 1;
        continue;
      }
      edits += 1;
      if (edits > 1) return false;
      if (aLen > bLen) {
        i += 1;
      } else if (bLen > aLen) {
        j += 1;
      } else {
        i += 1;
        j += 1;
      }
    }
    if (i < aLen || j < bLen) {
      edits += 1;
    }
    return edits <= 1;
  };

  const matchesFuzzy = (value: string | undefined) => {
    if (!value || !normalizedQuery) return false;
    const target = value.toLowerCase();
    const query = normalizedQuery.toLowerCase();

    if (isDistanceOneOrLess(target, query)) return true;

    const tokens = target.split(/[^a-z0-9]+/i).filter(Boolean);
    return tokens.some((token) => {
      if (isDistanceOneOrLess(token, query)) return true;
      if (query.length >= token.length) return false;
      for (let i = 1; i <= token.length; i += 1) {
        const prefix = token.slice(0, i);
        if (isDistanceOneOrLess(prefix, query)) return true;
      }
      return false;
    });
  };

  const filterGroups = (groups: typeof activeGroups) =>
    groups
      .map((group) => {
        const groupMatches = matchesText(group.name);
        const filteredTiles = group.tiles.filter((tile) =>
          matchesText(tile.title) || matchesText(tile.url)
        );

        const filteredSubGroups =
          group.subGroups
            ?.map((subGroup) => {
              const subGroupMatches = matchesText(subGroup.name);
              const matchingTiles = subGroup.tiles.filter((tile) =>
                matchesText(tile.title) || matchesText(tile.url)
              );

              if (!groupMatches && !subGroupMatches && matchingTiles.length === 0) {
                return null;
              }

              return {
                ...subGroup,
                tiles: groupMatches || subGroupMatches ? subGroup.tiles : matchingTiles,
              };
            })
            .filter((subGroup): subGroup is NonNullable<typeof subGroup> => Boolean(subGroup)) || [];

        if (!groupMatches && filteredTiles.length === 0 && filteredSubGroups.length === 0) {
          return null;
        }

        return {
          ...group,
          tiles: groupMatches ? group.tiles : filteredTiles,
          subGroups: filteredSubGroups,
        };
      })
      .filter((group): group is NonNullable<typeof group> => Boolean(group));

  const searchResultsExact = normalizedQuery
    ? data.tabs
        .map((tab) => ({
          tabId: tab.id,
          tabName: tab.name,
          groups: filterGroups(tab.groups),
        }))
        .filter((tab) => tab.groups.length > 0)
    : [];

  const filterGroupsFuzzy = (groups: typeof activeGroups) =>
    groups
      .map((group) => {
        const groupMatches = matchesFuzzy(group.name);
        const filteredTiles = group.tiles.filter((tile) =>
          matchesFuzzy(tile.title) || matchesFuzzy(tile.url)
        );

        const filteredSubGroups =
          group.subGroups
            ?.map((subGroup) => {
              const subGroupMatches = matchesFuzzy(subGroup.name);
              const matchingTiles = subGroup.tiles.filter((tile) =>
                matchesFuzzy(tile.title) || matchesFuzzy(tile.url)
              );

              if (!groupMatches && !subGroupMatches && matchingTiles.length === 0) {
                return null;
              }

              return {
                ...subGroup,
                tiles: groupMatches || subGroupMatches ? subGroup.tiles : matchingTiles,
              };
            })
            .filter((subGroup): subGroup is NonNullable<typeof subGroup> => Boolean(subGroup)) || [];

        if (!groupMatches && filteredTiles.length === 0 && filteredSubGroups.length === 0) {
          return null;
        }

        return {
          ...group,
          tiles: groupMatches ? group.tiles : filteredTiles,
          subGroups: filteredSubGroups,
        };
      })
      .filter((group): group is NonNullable<typeof group> => Boolean(group));

  const searchResultsFuzzy = normalizedQuery
    ? data.tabs
        .map((tab) => ({
          tabId: tab.id,
          tabName: tab.name,
          groups: filterGroupsFuzzy(tab.groups),
        }))
        .filter((tab) => tab.groups.length > 0)
    : [];

  const searchResults = searchResultsExact.length > 0 ? searchResultsExact : searchResultsFuzzy;

  const searchSignature = useMemo(() => {
    if (!normalizedQuery) {
      return '';
    }
    const parts: string[] = [];
    for (const tab of searchResults) {
      for (const group of tab.groups) {
        parts.push(`g:${group.id}`);
        for (const tile of group.tiles) {
          parts.push(`t:${tile.id}`);
        }
        if (group.subGroups) {
          for (const subGroup of group.subGroups) {
            parts.push(`sg:${subGroup.id}`);
            for (const tile of subGroup.tiles) {
              parts.push(`t:${tile.id}`);
            }
          }
        }
      }
    }
    return parts.join('|');
  }, [normalizedQuery, searchResults]);

  useEffect(() => {
    if (!searchQuery) return;
    if (searchSignature === lastSearchSignatureRef.current) return;
    lastSearchSignatureRef.current = searchSignature;
    setSearchAnimate(true);
    const timer = window.setTimeout(() => setSearchAnimate(false), 260);
    return () => window.clearTimeout(timer);
  }, [searchQuery, searchSignature]);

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
        onImportChrome={handleOpenChromeImport}
        onExport={handleExport}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        isSearchActive={normalizedQuery.length > 0}
      />

      <div className="app-content">
        <div className="search-bar">
          <input
            id="search"
            type="search"
            placeholder="Search bookmarks or sub-groups..."
            value={searchInputValue}
            onChange={(e) => setSearchInputValue(e.target.value)}
            className="search-input"
            aria-label="Search bookmarks and sub-groups"
            ref={searchInputRef}
            autoFocus
          />
        </div>
        <div className={`app-results ${searchAnimate || tabAnimate ? 'results-fade' : ''}`}>
        {loading ? (
          <div className="loading-inline">Loading...</div>
        ) : !hasAnyGroups ? (
          <div style={{ textAlign: 'center', color: 'white', fontSize: '18px', marginTop: '60px' }}>
            No groups yet. Click "Add Group" to get started!
          </div>
        ) : normalizedQuery && searchResults.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'white', fontSize: '16px', marginTop: '40px' }}>
            No bookmarks or sub-groups match your search.
          </div>
        ) : normalizedQuery ? (
          searchResults.map((tab) => (
            <div key={tab.tabId} className="search-tab-section">
              <div className="search-tab-title">{tab.tabName}</div>
              {tab.groups
                .sort((a, b) => a.order - b.order)
                .map((group) => (
                  <TileGroup
                    key={group.id}
                    group={group}
                    onAddTile={() => handleAddTile(group.id)}
                    onEditGroup={() => handleEditGroup(group.id)}
                    onDeleteGroup={() => handleDeleteGroup(group.id)}
                    onEditTile={(tileId, subGroupId) => handleEditTile(group.id, tileId, subGroupId)}
                    onDeleteTile={(tileId, subGroupId) => handleDeleteTile(group.id, tileId, subGroupId)}
                    onReorderTiles={(tileIds) => handleReorderTiles(group.id, tileIds)}
                    onAddSubGroup={() => handleAddSubGroup(group.id)}
                    onEditSubGroup={(subGroupId) => handleEditSubGroup(group.id, subGroupId)}
                    onDeleteSubGroup={(subGroupId) => handleDeleteSubGroup(group.id, subGroupId)}
                    onSetSubGroupLink={(subGroupId) => handleSetSubGroupLink(group.id, subGroupId)}
                    onAddTileToSubGroup={(subGroupId) => handleAddTileToSubGroup(group.id, subGroupId)}
                    onReorderTilesInSubGroup={(subGroupId, tileIds) => handleReorderTilesInSubGroup(group.id, subGroupId, tileIds)}
                    onReorderSubGroups={(subGroupIds) => handleReorderSubGroups(group.id, subGroupIds)}
                    onMoveTile={(tileId, fromSubGroupId, toSubGroupId) => handleMoveTile(group.id, tileId, fromSubGroupId, toSubGroupId)}
                    onMoveTileAcrossGroups={(fromGroupId, toGroupId, tileId, fromSubGroupId, toSubGroupId) =>
                      handleMoveTileAcrossGroups(fromGroupId, toGroupId, tileId, fromSubGroupId, toSubGroupId)}
                    onMoveSubGroupAcrossGroups={(fromGroupId, toGroupId, subGroupId) =>
                      handleMoveSubGroupAcrossGroups(fromGroupId, toGroupId, subGroupId)}
                    isDragDisabled={normalizedQuery.length > 0}
                  />
                ))}
            </div>
          ))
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
                onSetSubGroupLink={(subGroupId) => handleSetSubGroupLink(group.id, subGroupId)}
                onAddTileToSubGroup={(subGroupId) => handleAddTileToSubGroup(group.id, subGroupId)}
                onReorderTilesInSubGroup={(subGroupId, tileIds) => handleReorderTilesInSubGroup(group.id, subGroupId, tileIds)}
                onReorderSubGroups={(subGroupIds) => handleReorderSubGroups(group.id, subGroupIds)}
                onMoveTile={(tileId, fromSubGroupId, toSubGroupId) => handleMoveTile(group.id, tileId, fromSubGroupId, toSubGroupId)}
                onMoveTileAcrossGroups={(fromGroupId, toGroupId, tileId, fromSubGroupId, toSubGroupId) =>
                  handleMoveTileAcrossGroups(fromGroupId, toGroupId, tileId, fromSubGroupId, toSubGroupId)}
                onMoveSubGroupAcrossGroups={(fromGroupId, toGroupId, subGroupId) =>
                  handleMoveSubGroupAcrossGroups(fromGroupId, toGroupId, subGroupId)}
                isDragDisabled={normalizedQuery.length > 0}
              />
            ))
        )}
        </div>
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
        initialColor={subGroupModal.initialColor}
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

      <BookmarkImportModal
        isOpen={bookmarkImportModalOpen}
        onClose={() => setBookmarkImportModalOpen(false)}
        onImport={handleImportFromChrome}
      />

      <AddCurrentTabModal
        isOpen={addCurrentTabModalOpen}
        onClose={() => setAddCurrentTabModalOpen(false)}
        data={data}
        activeTabId={data.activeTabId}
        tabInfo={addCurrentTabInfo}
        onAdd={handleAddCurrentTabBookmark}
      />
      <ShortcutsModal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />
    </div>
  );
}

export default App;
