import Modal from './Modal';
import './ShortcutsModal.css';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: 'Ctrl + Shift + F', label: 'Open a new tab and focus search' },
  { keys: 'Ctrl + Shift + V', label: 'Add current tab as a bookmark' },
];

function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Keyboard Shortcuts">
      <div className="shortcuts-list">
        {SHORTCUTS.map((shortcut) => (
          <div key={shortcut.keys} className="shortcuts-row">
            <span className="shortcuts-keys">{shortcut.keys}</span>
            <span className="shortcuts-label">{shortcut.label}</span>
          </div>
        ))}
      </div>
    </Modal>
  );
}

export default ShortcutsModal;
