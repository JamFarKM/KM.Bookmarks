# Chrome Bookmark Tiles

A Chrome extension that replaces your new tab with a customizable tile-based bookmark organizer.

## Features

- **Tile-Based Interface**: Organize bookmarks in a visual grid layout
- **Group Organization**: Create groups for different categories (Azure Pipelines, Grafana Dashboards, etc.)
- **Drag & Drop**: Reorder tiles within groups by dragging them
- **CRUD Operations**: Add, edit, and delete both tiles and groups
- **Import/Export**: Backup and restore your bookmarks as JSON files
- **Local Storage**: All data stored locally in Chrome Storage (syncs across devices if Chrome Sync is enabled)
- **No Backend Required**: Completely self-contained extension

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the extension:
```bash
npm run build
```

3. Load in Chrome:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

4. Open a new tab to see your Bookmark Tiles!

## Usage

### Adding Groups
1. Click "➕ Add Group" in the top right
2. Enter a group name (e.g., "Azure Pipelines", "Grafana Dashboards")
3. Click "Add"

### Adding Bookmarks
1. Click the "➕" button on any group
2. Enter a title and URL
3. Click "Add"

### Editing & Deleting
- Hover over tiles or groups to see edit/delete buttons
- Edit: Click the ✏️ button
- Delete: Click the 🗑️ button

### Reordering
- Drag and drop tiles to reorder them within a group

### Import/Export
- **Export**: Click "📤 Export" to download your bookmarks as JSON
- **Import**: Click "📥 Import" to restore from a JSON file

## Development

Run in dev mode:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

## Project Structure

```
chrome-bookmark-tiles/
├── src/
│   ├── components/       # React components
│   │   ├── Tile.tsx     # Individual bookmark tile
│   │   ├── TileGroup.tsx # Group containing tiles
│   │   ├── Modal.tsx    # Modal wrapper
│   │   ├── TileModal.tsx # Add/edit tile modal
│   │   └── GroupModal.tsx # Add/edit group modal
│   ├── storage.ts       # Chrome Storage API wrapper
│   ├── types.ts         # TypeScript types
│   ├── App.tsx          # Main app component
│   └── main.tsx         # Entry point
├── manifest.json        # Chrome extension manifest
├── index.html          # HTML template
└── vite.config.ts      # Vite configuration

```

## Optional: Custom Icons

To customize the extension icon, add these files to `public/icons/`:
- icon16.png (16x16)
- icon48.png (48x48)
- icon128.png (128x128)

## Data Storage

All data is stored in Chrome's local storage using the `chrome.storage.local` API. The data structure:

```json
{
  "groups": [
    {
      "id": "unique-id",
      "name": "Group Name",
      "order": 0,
      "tiles": [
        {
          "id": "unique-id",
          "title": "Bookmark Title",
          "url": "https://example.com",
          "order": 0
        }
      ]
    }
  ]
}
```

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Chrome Storage API** - Data persistence
- **HTML5 Drag & Drop** - Reordering functionality
