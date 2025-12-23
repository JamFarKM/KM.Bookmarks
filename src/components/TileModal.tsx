import { useState, useEffect } from 'react';
import Modal from './Modal';
import './TileModal.css';

interface TileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, url: string, color?: string) => void;
  initialTitle?: string;
  initialUrl?: string;
  initialColor?: string;
  mode: 'add' | 'edit';
}

const PRESET_COLORS = [
  '#7aa2f7', '#6fb9d8', '#79cdbf', '#8fd48a',
  '#cfe096', '#f2d28f', '#e9b584', '#e39b9b',
  '#d9a6e3', '#b9b7f0', '#9fb8e6', '#8ab3c9',
  '#7fb7a8', '#9ec2a4', '#d8c29b', '#c8a4a4',
];

function TileModal({ isOpen, onClose, onSave, initialTitle = '', initialUrl = '', initialColor = '#7aa2f7', mode }: TileModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [url, setUrl] = useState(initialUrl);
  const [color, setColor] = useState(initialColor);

  useEffect(() => {
    setTitle(initialTitle);
    setUrl(initialUrl);
    setColor(initialColor || '#7aa2f7');
  }, [initialTitle, initialUrl, initialColor, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && url.trim()) {
      onSave(title.trim(), url.trim(), color);
      setTitle('');
      setUrl('');
      setColor('#7aa2f7');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'add' ? 'Add Bookmark' : 'Edit Bookmark'}>
      <form onSubmit={handleSubmit} className="tile-form">
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Title
          </label>
          <input
            type="text"
            id="title"
            className="form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Production Dashboard"
            autoFocus
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="url" className="form-label">
            URL
          </label>
          <input
            type="url"
            id="url"
            className="form-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Color</label>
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

export default TileModal;
