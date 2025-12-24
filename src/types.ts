export interface Tile {
  id: string;
  title: string;
  url: string;
  order: number;
  color?: string;
}

export interface SubGroup {
  id: string;
  name: string;
  order: number;
  linkUrl?: string;
  tiles: Tile[];
}

export interface BookmarkNode {
  id: string;
  title: string;
  url?: string;
  children?: BookmarkNode[];
}

export interface Group {
  id: string;
  name: string;
  order: number;
  tiles: Tile[];
  subGroups?: SubGroup[];
}

export interface Tab {
  id: string;
  name: string;
  order: number;
  groups: Group[];
}

export interface BookmarkData {
  tabs: Tab[];
  activeTabId?: string;
}
