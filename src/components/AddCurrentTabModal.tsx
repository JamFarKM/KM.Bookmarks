import { useEffect, useMemo, useState } from 'react';
import { BookmarkData, Group, SubGroup } from '../types';
import Modal from './Modal';
import './AddCurrentTabModal.css';

interface AddCurrentTabModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: BookmarkData;
  activeTabId?: string;
  tabInfo: { title: string; url: string } | null;
  onAdd: (tabId: string, groupId: string, subGroupId: string | null, info: { title: string; url: string }) => void;
}

function AddCurrentTabModal({ isOpen, onClose, data, activeTabId, tabInfo, onAdd }: AddCurrentTabModalProps) {
  const [selectedTabId, setSelectedTabId] = useState<string>('');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [selectedSubGroupId, setSelectedSubGroupId] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    const initialTabId = activeTabId || data.tabs[0]?.id || '';
    setSelectedTabId(initialTabId);
  }, [isOpen, activeTabId, data.tabs]);

  const selectedTab = useMemo(
    () => data.tabs.find((tab) => tab.id === selectedTabId),
    [data.tabs, selectedTabId]
  );

  useEffect(() => {
    if (!selectedTab) {
      setSelectedGroupId('');
      setSelectedSubGroupId('');
      return;
    }
    if (!selectedGroupId || !selectedTab.groups.find((group) => group.id === selectedGroupId)) {
      setSelectedGroupId(selectedTab.groups[0]?.id || '');
      setSelectedSubGroupId('');
    }
  }, [selectedTab, selectedGroupId]);

  const selectedGroup = useMemo(
    () => selectedTab?.groups.find((group) => group.id === selectedGroupId),
    [selectedTab, selectedGroupId]
  );

  const subGroups = selectedGroup?.subGroups || [];

  const handleSubmit = () => {
    if (!tabInfo || !selectedTabId || !selectedGroupId) return;
    onAdd(selectedTabId, selectedGroupId, selectedSubGroupId || null, tabInfo);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Bookmark Current Tab">
      <div className="add-current-modal">
        <div className="add-current-meta">
          <div className="add-current-label">Tab</div>
          <div className="add-current-value">{tabInfo?.title || 'Unknown tab'}</div>
          <div className="add-current-url">{tabInfo?.url}</div>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="current-tab-target">
            App Tab
          </label>
          <select
            id="current-tab-target"
            className="form-input"
            value={selectedTabId}
            onChange={(e) => setSelectedTabId(e.target.value)}
          >
            {data.tabs.map((tab) => (
              <option key={tab.id} value={tab.id}>
                {tab.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="current-group-target">
            Section
          </label>
          <select
            id="current-group-target"
            className="form-input"
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
          >
            {(selectedTab?.groups || []).map((group: Group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="current-subgroup-target">
            Sub-Section (optional)
          </label>
          <select
            id="current-subgroup-target"
            className="form-input"
            value={selectedSubGroupId}
            onChange={(e) => setSelectedSubGroupId(e.target.value)}
          >
            <option value="">None</option>
            {subGroups.map((subGroup: SubGroup) => (
              <option key={subGroup.id} value={subGroup.id}>
                {subGroup.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-actions">
          <button type="button" className="form-btn form-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="form-btn form-btn-submit" onClick={handleSubmit} disabled={!tabInfo}>
            Add Bookmark
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default AddCurrentTabModal;
