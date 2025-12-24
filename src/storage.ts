import { BookmarkData, Group, Tile, SubGroup, Tab } from './types';

const STORAGE_KEY = 'bookmarkTilesData';

// Default data structure
const DEFAULT_DATA: BookmarkData = {
  tabs: [
    {
      id: 'tab-1',
      name: 'Work',
      order: 0,
      groups: [
        {
          id: '1',
          name: 'Azure Pipelines',
          order: 0,
          tiles: [
            {
              id: '1-1',
              title: 'Main Pipeline',
              url: 'https://dev.azure.com',
              order: 0,
              color: '#8fd48a',
            },
          ],
          subGroups: [],
        },
        {
          id: '2',
          name: 'Grafana Dashboards',
          order: 1,
          tiles: [],
          subGroups: [
            {
              id: '2-sg-1',
              name: 'Reporting Microservice',
              order: 0,
              tiles: [
                {
                  id: '2-1',
                  title: 'Reporting Dashboard',
                  url: 'https://grafana.com/reporting',
                  order: 0,
                  color: '#7aa2f7',
                },
              ],
            },
            {
              id: '2-sg-2',
              name: 'Performance Microservice',
              order: 1,
              tiles: [
                {
                  id: '2-2',
                  title: 'Performance Metrics',
                  url: 'https://grafana.com/performance',
                  order: 0,
                  color: '#d9a6e3',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  activeTabId: 'tab-1',
};

// Load data from Chrome storage
export async function loadData(): Promise<BookmarkData> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      if (result[STORAGE_KEY]) {
        const data = result[STORAGE_KEY] as any;

        // Migrate old format (groups) to new format (tabs)
        if (data.groups && !data.tabs) {
          const migratedData: BookmarkData = {
            tabs: [
              {
                id: generateId(),
                name: 'Main',
                order: 0,
                groups: data.groups.map((group: Group) => ({
                  ...group,
                  subGroups: group.subGroups || [],
                })),
              },
            ],
            activeTabId: undefined,
          };
          migratedData.activeTabId = migratedData.tabs[0].id;
          saveData(migratedData);
          resolve(migratedData);
        } else {
          // Ensure backward compatibility - add subGroups if not present
          const bookmarkData = data as BookmarkData;
          bookmarkData.tabs = bookmarkData.tabs.map((tab) => ({
            ...tab,
            groups: tab.groups.map((group) => ({
              ...group,
              subGroups: group.subGroups || [],
            })),
          }));
          if (!bookmarkData.activeTabId && bookmarkData.tabs.length > 0) {
            bookmarkData.activeTabId = bookmarkData.tabs[0].id;
          }
          resolve(bookmarkData);
        }
      } else {
        // First time - initialize with default data
        saveData(DEFAULT_DATA);
        resolve(DEFAULT_DATA);
      }
    });
  });
}

// Save data to Chrome storage
export async function saveData(data: BookmarkData): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: data }, () => {
      resolve();
    });
  });
}

// Helper: Generate unique ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Helper: Set active tab
export async function setActiveTab(tabId: string): Promise<void> {
  const data = await loadData();
  data.activeTabId = tabId;
  await saveData(data);
}

// Helper: Add a new tab
export async function addTab(name: string): Promise<Tab> {
  const data = await loadData();
  const newTab: Tab = {
    id: generateId(),
    name,
    order: data.tabs.length,
    groups: [],
  };
  data.tabs.push(newTab);
  await saveData(data);
  return newTab;
}

// Helper: Update a tab
export async function updateTab(tabId: string, updates: Partial<Tab>): Promise<void> {
  const data = await loadData();
  const tabIndex = data.tabs.findIndex((t) => t.id === tabId);
  if (tabIndex !== -1) {
    data.tabs[tabIndex] = { ...data.tabs[tabIndex], ...updates };
    await saveData(data);
  }
}

// Helper: Delete a tab
export async function deleteTab(tabId: string): Promise<void> {
  const data = await loadData();
  data.tabs = data.tabs.filter((t) => t.id !== tabId);
  // If we deleted the active tab, set a new active tab
  if (data.activeTabId === tabId && data.tabs.length > 0) {
    data.activeTabId = data.tabs[0].id;
  }
  await saveData(data);
}

// Helper: Add a new group (to active tab)
export async function addGroup(tabId: string, name: string): Promise<Group> {
  const data = await loadData();
  const tab = data.tabs.find((t) => t.id === tabId);
  if (!tab) throw new Error('Tab not found');

  const newGroup: Group = {
    id: generateId(),
    name,
    order: tab.groups.length,
    tiles: [],
    subGroups: [],
  };
  tab.groups.push(newGroup);
  await saveData(data);
  return newGroup;
}

// Helper: Update a group
export async function updateGroup(groupId: string, updates: Partial<Group>): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const groupIndex = tab.groups.findIndex((g) => g.id === groupId);
    if (groupIndex !== -1) {
      tab.groups[groupIndex] = { ...tab.groups[groupIndex], ...updates };
      await saveData(data);
      return;
    }
  }
}

// Helper: Delete a group
export async function deleteGroup(groupId: string): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    tab.groups = tab.groups.filter((g) => g.id !== groupId);
  }
  await saveData(data);
}

// Helper: Add a tile to a group
export async function addTile(groupId: string, title: string, url: string, color?: string): Promise<Tile> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      const newTile: Tile = {
        id: generateId(),
        title,
        url,
        order: group.tiles.length,
        color,
      };
      group.tiles.push(newTile);
      await saveData(data);
      return newTile;
    }
  }
  throw new Error('Group not found');
}

// Helper: Update a tile
export async function updateTile(
  groupId: string,
  tileId: string,
  updates: Partial<Tile>
): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      const tileIndex = group.tiles.findIndex((t) => t.id === tileId);
      if (tileIndex !== -1) {
        group.tiles[tileIndex] = { ...group.tiles[tileIndex], ...updates };
        await saveData(data);
      }
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Delete a tile
export async function deleteTile(groupId: string, tileId: string): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      group.tiles = group.tiles.filter((t) => t.id !== tileId);
      await saveData(data);
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Reorder groups
export async function reorderGroups(tabId: string, groupIds: string[]): Promise<void> {
  const data = await loadData();
  const tab = data.tabs.find((t) => t.id === tabId);
  if (!tab) throw new Error('Tab not found');

  const reorderedGroups = groupIds.map((id, index) => {
    const group = tab.groups.find((g) => g.id === id);
    if (group) {
      return { ...group, order: index };
    }
    return null;
  }).filter((g): g is Group => g !== null);

  tab.groups = reorderedGroups;
  await saveData(data);
}

// Helper: Reorder tiles within a group
export async function reorderTiles(groupId: string, tileIds: string[]): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      const reorderedTiles = tileIds.map((id, index) => {
        const tile = group.tiles.find((t) => t.id === id);
        if (tile) {
          return { ...tile, order: index };
        }
        return null;
      }).filter((t): t is Tile => t !== null);

      group.tiles = reorderedTiles;
      await saveData(data);
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Add a sub-group to a group
export async function addSubGroup(groupId: string, name: string): Promise<SubGroup> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      if (!group.subGroups) group.subGroups = [];

      const newSubGroup: SubGroup = {
        id: generateId(),
        name,
        order: group.subGroups.length,
        tiles: [],
      };
      group.subGroups.push(newSubGroup);
      await saveData(data);
      return newSubGroup;
    }
  }
  throw new Error('Group not found');
}

// Helper: Update a sub-group
export async function updateSubGroup(
  groupId: string,
  subGroupId: string,
  updates: Partial<SubGroup>
): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      const subGroupIndex = group.subGroups?.findIndex((sg) => sg.id === subGroupId) ?? -1;
      if (subGroupIndex !== -1 && group.subGroups) {
        group.subGroups[subGroupIndex] = { ...group.subGroups[subGroupIndex], ...updates };
        await saveData(data);
      }
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Delete a sub-group
export async function deleteSubGroup(groupId: string, subGroupId: string): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      if (group.subGroups) {
        group.subGroups = group.subGroups.filter((sg) => sg.id !== subGroupId);
        await saveData(data);
      }
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Add a tile to a sub-group
export async function addTileToSubGroup(
  groupId: string,
  subGroupId: string,
  title: string,
  url: string,
  color?: string
): Promise<Tile> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      const subGroup = group.subGroups?.find((sg) => sg.id === subGroupId);
      if (!subGroup) throw new Error('SubGroup not found');

      const newTile: Tile = {
        id: generateId(),
        title,
        url,
        order: subGroup.tiles.length,
        color,
      };
      subGroup.tiles.push(newTile);
      await saveData(data);
      return newTile;
    }
  }
  throw new Error('Group not found');
}

// Helper: Update a tile in a sub-group
export async function updateTileInSubGroup(
  groupId: string,
  subGroupId: string,
  tileId: string,
  updates: Partial<Tile>
): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      const subGroup = group.subGroups?.find((sg) => sg.id === subGroupId);
      if (!subGroup) throw new Error('SubGroup not found');

      const tileIndex = subGroup.tiles.findIndex((t) => t.id === tileId);
      if (tileIndex !== -1) {
        subGroup.tiles[tileIndex] = { ...subGroup.tiles[tileIndex], ...updates };
        await saveData(data);
      }
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Delete a tile from a sub-group
export async function deleteTileFromSubGroup(
  groupId: string,
  subGroupId: string,
  tileId: string
): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      const subGroup = group.subGroups?.find((sg) => sg.id === subGroupId);
      if (!subGroup) throw new Error('SubGroup not found');

      subGroup.tiles = subGroup.tiles.filter((t) => t.id !== tileId);
      await saveData(data);
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Reorder tiles within a sub-group
export async function reorderTilesInSubGroup(
  groupId: string,
  subGroupId: string,
  tileIds: string[]
): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group) {
      const subGroup = group.subGroups?.find((sg) => sg.id === subGroupId);
      if (!subGroup) throw new Error('SubGroup not found');

      const reorderedTiles = tileIds
        .map((id, index) => {
          const tile = subGroup.tiles.find((t) => t.id === id);
          if (tile) {
            return { ...tile, order: index };
          }
          return null;
        })
        .filter((t): t is Tile => t !== null);

      subGroup.tiles = reorderedTiles;
      await saveData(data);
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Reorder sub-groups within a group
export async function reorderSubGroups(groupId: string, subGroupIds: string[]): Promise<void> {
  const data = await loadData();
  for (const tab of data.tabs) {
    const group = tab.groups.find((g) => g.id === groupId);
    if (group && group.subGroups) {
      const reorderedSubGroups = subGroupIds
        .map((id, index) => {
          const subGroup = group.subGroups?.find((sg) => sg.id === id);
          if (subGroup) {
            return { ...subGroup, order: index };
          }
          return null;
        })
        .filter((sg): sg is SubGroup => sg !== null);

      group.subGroups = reorderedSubGroups;
      await saveData(data);
      return;
    }
  }
  throw new Error('Group not found');
}

// Helper: Move a tile between containers (group to subgroup, subgroup to group, etc)
export async function moveTile(
  fromGroupId: string,
  toGroupId: string,
  tileId: string,
  fromSubGroupId?: string,
  toSubGroupId?: string
): Promise<void> {
  const data = await loadData();

  let fromGroup: Group | undefined;
  let toGroup: Group | undefined;

  // Find groups across all tabs
  for (const tab of data.tabs) {
    if (!fromGroup) {
      fromGroup = tab.groups.find((g) => g.id === fromGroupId);
    }
    if (!toGroup) {
      toGroup = tab.groups.find((g) => g.id === toGroupId);
    }
    if (fromGroup && toGroup) break;
  }

  if (!fromGroup || !toGroup) throw new Error('Group not found');

  let tile: Tile | undefined;

  // Find and remove tile from source
  if (fromSubGroupId) {
    const fromSubGroup = fromGroup.subGroups?.find((sg) => sg.id === fromSubGroupId);
    if (fromSubGroup) {
      const tileIndex = fromSubGroup.tiles.findIndex((t) => t.id === tileId);
      if (tileIndex !== -1) {
        [tile] = fromSubGroup.tiles.splice(tileIndex, 1);
      }
    }
  } else {
    const tileIndex = fromGroup.tiles.findIndex((t) => t.id === tileId);
    if (tileIndex !== -1) {
      [tile] = fromGroup.tiles.splice(tileIndex, 1);
    }
  }

  if (!tile) throw new Error('Tile not found');

  // Add tile to destination
  if (toSubGroupId) {
    const toSubGroup = toGroup.subGroups?.find((sg) => sg.id === toSubGroupId);
    if (toSubGroup) {
      tile.order = toSubGroup.tiles.length;
      toSubGroup.tiles.push(tile);
    }
  } else {
    tile.order = toGroup.tiles.length;
    toGroup.tiles.push(tile);
  }

  await saveData(data);
}

// Helper: Move a sub-group between groups
export async function moveSubGroup(
  fromGroupId: string,
  toGroupId: string,
  subGroupId: string
): Promise<void> {
  const data = await loadData();

  let fromGroup: Group | undefined;
  let toGroup: Group | undefined;

  for (const tab of data.tabs) {
    if (!fromGroup) {
      fromGroup = tab.groups.find((g) => g.id === fromGroupId);
    }
    if (!toGroup) {
      toGroup = tab.groups.find((g) => g.id === toGroupId);
    }
    if (fromGroup && toGroup) break;
  }

  if (!fromGroup || !toGroup) throw new Error('Group not found');

  const fromSubGroups = fromGroup.subGroups || [];
  const subGroupIndex = fromSubGroups.findIndex((sg) => sg.id === subGroupId);
  if (subGroupIndex === -1) throw new Error('SubGroup not found');

  const [subGroup] = fromSubGroups.splice(subGroupIndex, 1);
  fromGroup.subGroups = fromSubGroups.map((sg, index) => ({ ...sg, order: index }));

  if (!toGroup.subGroups) {
    toGroup.subGroups = [];
  }
  subGroup.order = toGroup.subGroups.length;
  toGroup.subGroups.push(subGroup);

  await saveData(data);
}

// Export all data as JSON
export async function exportData(): Promise<string> {
  const data = await loadData();
  return JSON.stringify(data, null, 2);
}

// Import data from JSON
export async function importData(jsonString: string): Promise<void> {
  try {
    const data = JSON.parse(jsonString) as BookmarkData;
    await saveData(data);
  } catch (error) {
    throw new Error('Invalid JSON format');
  }
}
