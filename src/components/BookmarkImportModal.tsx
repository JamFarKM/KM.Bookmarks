import { useEffect, useMemo, useState } from 'react';
import { BookmarkNode } from '../types';
import Modal from './Modal';
import './BookmarkImportModal.css';

interface BookmarkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (tree: BookmarkNode[], selectedIds: string[]) => void;
}

function BookmarkImportModal({ isOpen, onClose, onImport }: BookmarkImportModalProps) {
  const [tree, setTree] = useState<BookmarkNode[] | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setError(null);
    setTree(null);
    setSelectedIds(new Set());
    setExpandedIds(new Set());

    if (!chrome?.bookmarks?.getTree) {
      setLoading(false);
      setError('Chrome bookmarks API is not available.');
      return;
    }

    chrome.bookmarks.getTree((nodes) => {
      setTree(nodes as BookmarkNode[]);
      setLoading(false);
    });
  }, [isOpen]);

  const rootNodes = useMemo(() => {
    if (!tree || tree.length === 0) return [];
    if (tree.length === 1 && tree[0].children) return tree[0].children;
    return tree;
  }, [tree]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelected = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleImport = () => {
    if (!tree || selectedIds.size === 0) return;
    onImport(tree, Array.from(selectedIds));
    onClose();
  };

  const renderNode = (node: BookmarkNode, depth: number) => {
    const isFolder = Array.isArray(node.children) && node.children.length > 0;
    const isExpanded = expandedIds.has(node.id);
    const label = node.title || (node.url ? node.url : 'Untitled');

    return (
      <div key={node.id} className="bookmark-node" style={{ paddingLeft: `${depth * 14}px` }}>
        <div className="bookmark-node-row">
          {isFolder ? (
            <button
              type="button"
              className="bookmark-toggle"
              onClick={() => toggleExpanded(node.id)}
              aria-label={isExpanded ? 'Collapse folder' : 'Expand folder'}
            >
              {isExpanded ? '-' : '+'}
            </button>
          ) : (
            <span className="bookmark-toggle-spacer" />
          )}
          <input
            type="checkbox"
            className="bookmark-checkbox"
            checked={selectedIds.has(node.id)}
            onChange={() => toggleSelected(node.id)}
          />
          <span className={`bookmark-label ${node.url ? 'bookmark-leaf' : 'bookmark-folder'}`}>
            {label}
          </span>
        </div>
        {isFolder && isExpanded && node.children?.map((child) => renderNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Import from Chrome Bookmarks">
      <div className="bookmark-import">
        {loading && <div className="bookmark-status">Loading bookmarks...</div>}
        {!loading && error && <div className="bookmark-error">{error}</div>}
        {!loading && !error && rootNodes.length === 0 && (
          <div className="bookmark-status">No bookmarks found.</div>
        )}
        {!loading && !error && rootNodes.length > 0 && (
          <div className="bookmark-tree">
            {rootNodes.map((node) => renderNode(node, 0))}
          </div>
        )}
        <div className="bookmark-actions">
          <button type="button" className="form-btn form-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="form-btn form-btn-submit"
            onClick={handleImport}
            disabled={selectedIds.size === 0 || loading || Boolean(error)}
          >
            Import Selected
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default BookmarkImportModal;
