import { useState, useEffect } from 'react';
import Modal from './Modal';
import './TileModal.css';

interface GroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  initialName?: string;
  mode: 'add' | 'edit';
}

function GroupModal({ isOpen, onClose, onSave, initialName = '', mode }: GroupModalProps) {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    setName(initialName);
  }, [initialName, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim());
      setName('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'add' ? 'Add Group' : 'Edit Group'}>
      <form onSubmit={handleSubmit} className="tile-form">
        <div className="form-group">
          <label htmlFor="groupName" className="form-label">
            Group Name
          </label>
          <input
            type="text"
            id="groupName"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Azure Pipelines"
            autoFocus
            required
          />
        </div>
        <div className="form-actions">
          <button type="button" className="form-btn form-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="form-btn form-btn-submit">
            {mode === 'add' ? 'Add' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default GroupModal;
