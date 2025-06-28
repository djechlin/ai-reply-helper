class PopupManager {
  #createHTML = () => `
    <div class="ai-popup-header">
      <span>AI Reply Helper</span>
      <button class="ai-popup-close">&times;</button>
    </div>
    <div class="ai-popup-content">
      <div class="ai-selected-text">
        <label>Selected Text:</label>
        <div class="ai-text-preview"></div>
      </div>
      <div class="ai-action-buttons">
        <button class="ai-btn ai-btn-critique">Critique</button>
        <button class="ai-btn ai-btn-rewrite">Rewrite</button>
        <button class="ai-btn ai-btn-improve">Improve</button>
      </div>
      <div class="ai-response-area">
        <label>AI Response:</label>
        <div class="ai-response-text"></div>
        <div class="ai-response-actions">
          <button class="ai-btn ai-btn-replace">Replace Original</button>
          <button class="ai-btn ai-btn-copy">Copy</button>
        </div>
      </div>
    </div>
  `;
  
  constructor() {
    this.state = {
      aiPopup: null,
      selectedText: '',
      targetTextarea: null
    };
  }
  
  show(x, y, text, targetElement) {
    console.log('[ai-reply-helper] show', x, y, text.substring(0, 50) + '...', targetElement?.tagName);
    this.destroy();
    
    const aiPopup = document.createElement('div');
    aiPopup.id = 'ai-reply-helper-popup';
    aiPopup.innerHTML = this.#createHTML();
    
    this.state = {
      aiPopup,
      selectedText: text,
      targetTextarea: targetElement
    };
    
    console.log('[ai-reply-helper] appending');
    
    document.body.appendChild(aiPopup);
    
    aiPopup.querySelector('.ai-popup-close').addEventListener('click', () => this.hide());
    aiPopup.querySelector('.ai-btn-critique').addEventListener('click', () => this.#sendToAI('critique'));
    aiPopup.querySelector('.ai-btn-rewrite').addEventListener('click', () => this.#sendToAI('rewrite'));
    aiPopup.querySelector('.ai-btn-improve').addEventListener('click', () => this.#sendToAI('improve'));
    aiPopup.querySelector('.ai-btn-replace').addEventListener('click', () => this.#replaceText());
    aiPopup.querySelector('.ai-btn-copy').addEventListener('click', () => this.#copyResponse());
    
    aiPopup.querySelector('.ai-text-preview').textContent = text.substring(0, 100) + (text.length > 100 ? '...' : '');
    
    const left = Math.min(x, window.innerWidth - 320);
    const top = Math.min(y, window.innerHeight - 200);
    
    aiPopup.style.left = left + 'px';
    aiPopup.style.top = top + 'px';
    
    aiPopup.classList.add('visible');
  }
  
  hide() {
    console.log('[ai-reply-helper] hide');
    if (this.state.aiPopup) {
      this.state.aiPopup.classList.remove('visible');
    }
  }
  
  destroy() {
    console.log('[ai-reply-helper] destroy');
    if (this.state.aiPopup) {
      this.state.aiPopup.remove();
    }
    this.state = {
      aiPopup: null,
      selectedText: '',
      targetTextarea: null
    };
  }
  
  #sendToAI(action) {
    console.log('[ai-reply-helper] #sendToAI', action);
    const responseArea = this.state.aiPopup.querySelector('.ai-response-area');
    const responseText = this.state.aiPopup.querySelector('.ai-response-text');
    
    responseText.innerHTML = '<div class="ai-loading">Sending to AI...</div>';
    responseArea.style.display = 'block';
    
    const runtimeAPI = typeof browser !== 'undefined' ? browser : chrome;
    console.log('[ai-reply-helper] sending message to background script');
    runtimeAPI.runtime.sendMessage({
      action: 'sendToAI',
      text: this.state.selectedText,
      type: action,
      url: window.location.href,
      domain: window.location.hostname,
      title: document.title
    }, (response) => {
      if (response.success) {
        responseText.textContent = response.result;
      } else {
        console.error('[ai-reply-helper] AI request failed:', response.error);
        responseText.innerHTML = '<div class="ai-error">Error: ' + response.error + '</div>';
      }
    });
  }
  
  #replaceText() {
    console.log('[ai-reply-helper] #replaceText');
    if (this.state.targetTextarea) {
      const responseText = this.state.aiPopup.querySelector('.ai-response-text').textContent;
      const start = this.state.targetTextarea.selectionStart;
      const end = this.state.targetTextarea.selectionEnd;
      const fullText = this.state.targetTextarea.value;
      
      this.state.targetTextarea.value = fullText.substring(0, start) + responseText + fullText.substring(end);
      this.state.targetTextarea.focus();
      this.state.targetTextarea.setSelectionRange(start, start + responseText.length);
      
      this.destroy();
    }
  }
  
  #copyResponse() {
    console.log('[ai-reply-helper] #copyResponse');
    const responseText = this.state.aiPopup.querySelector('.ai-response-text').textContent;
    navigator.clipboard.writeText(responseText).then(() => {
      const btn = this.state.aiPopup.querySelector('.ai-btn-copy');
      const originalText = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => {
        btn.textContent = originalText;
      }, 1000);
    });
  }
}

const popupManager = new PopupManager();

function handleTextSelection(e) {
  const selection = window.getSelection();
  const selectedText = selection.toString().trim();
  console.log('[ai-reply-helper] handleTextSelection', selectedText.substring(0, 50) + '...', 'tagName=', e.target.tagName, 'isContentEditable=', e.target.isContentEditable, 'type=', e.target.type);

  if (selectedText.length > 0 && (e.target.tagName === 'TEXTAREA' || e.target.isContentEditable || (e.target.tagName === 'INPUT' && e.target.type === 'text'))) {
    const rect = selection.getRangeAt(0).getBoundingClientRect();
    popupManager.show(rect.right + 10, rect.top, selectedText, e.target);
  }
}

document.addEventListener('mouseup', handleTextSelection);