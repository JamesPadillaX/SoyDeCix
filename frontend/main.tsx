import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global input block for SQL Injection / XSS mitigation (Strips < and >)
document.addEventListener('keypress', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
    if (e.key === '<' || e.key === '>') {
      e.preventDefault();
    }
  }
}, true);

document.addEventListener('paste', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
    const text = e.clipboardData?.getData('text') || '';
    if (/[<>]/g.test(text)) {
      e.preventDefault();
      const sanitized = text.replace(/[<>]/g, '');
      const start = e.target.selectionStart || 0;
      const end = e.target.selectionEnd || 0;
      const val = e.target.value;
      const newVal = val.slice(0, start) + sanitized + val.slice(end);
      
      e.target.value = newVal;
      
      // Notify React value tracker of programmatic change
      const tracker = (e.target as any)._valueTracker;
      if (tracker) {
        tracker.setValue(val);
      }
      
      const event = new Event('input', { bubbles: true });
      e.target.dispatchEvent(event);
      
      const newCursorPos = start + sanitized.length;
      setTimeout(() => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
          e.target.setSelectionRange(newCursorPos, newCursorPos);
        }
      }, 0);
    }
  }
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
