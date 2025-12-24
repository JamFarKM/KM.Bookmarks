import { useState, useEffect } from 'react';
import Modal from './Modal';
import './TileModal.css';

interface SubGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, color?: string) => void;
  initialName?: string;
  initialColor?: string;
  mode: 'add' | 'edit';
}

const PRESET_COLORS = [
  '#7aa2f7', '#6fb9d8', '#79cdbf', '#8fd48a',
  '#cfe096', '#f2d28f', '#e9b584', '#e39b9b',
  '#d9a6e3', '#b9b7f0', '#9fb8e6', '#8ab3c9',
  '#7fb7a8', '#9ec2a4', '#d8c29b', '#c8a4a4',
];

function SubGroupModal({ isOpen, onClose, onSave, initialName = '', initialColor = '#7aa2f7', mode }: SubGroupModalProps) {
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor);

  useEffect(() => {
    setName(initialName);
    setColor(initialColor || '#7aa2f7');
  }, [initialName, initialColor, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim(), color);
      setName('');
      setColor('#7aa2f7');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'add' ? 'Add Sub-Group' : 'Edit Sub-Group'}>
      <form onSubmit={handleSubmit} className="tile-form">
        <div className="form-group">
          <label htmlFor="subGroupName" className="form-label">
            Sub-Group Name
          </label>
          <input
            type="text"
            id="subGroupName"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Reporting Microservice"
            autoFocus
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Bookmark Color</label>
          <div className="color-picker">
            {PRESET_COLORS.map((presetColor) => (
              <button
                key={presetColor}
                type="button"
                className={`color-option ${color === presetColor ? 'selected' : ''}`}
                style={{ backgroundColor: presetColor }}
                onClick={() => setColor(presetColor)}
                title={presetColor}
              />
            ))}
            <input
              type="color"
              className="color-input"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              title="Custom color"
            />
            <button type="button" className="color-clear-btn" onClick={() => setColor('')}>
              Clear
            </button>
          </div>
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

export default SubGroupModal;
