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
  '#F44336', '#E91E63', '#9C27B0', '#673AB7',
  '#3F51B5', '#2196F3', '#03A9F4', '#00BCD4',
  '#009688', '#4CAF50', '#8BC34A', '#CDDC39',
  '#FFC107', '#FF9800', '#FF5722', '#795548',
];

function TileModal({ isOpen, onClose, onSave, initialTitle = '', initialUrl = '', initialColor = '#2196F3', mode }: TileModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [url, setUrl] = useState(initialUrl);
  const [color, setColor] = useState(initialColor);

  useEffect(() => {
    setTitle(initialTitle);
    setUrl(initialUrl);
    setColor(initialColor || '#2196F3');
  }, [initialTitle, initialUrl, initialColor, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && url.trim()) {
      onSave(title.trim(), url.trim(), color);
      setTitle('');
      setUrl('');
      setColor('#2196F3');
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
