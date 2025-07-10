class SidebarManager {
  #createHTML = () => `
    <div class="ai-sidebar-toggle">
      <span class="ai-toggle-arrow">◀</span>
    </div>
    <div class="ai-sidebar-content">
      <div class="ai-sidebar-header">
        <span>AI Reply Helper</span>
      </div>
      <div class="ai-sidebar-body">
        <div class="ai-selected-text">
          <label>Selected Text:</label>
          <div class="ai-text-preview"></div>
        </div>
        <div class="ai-context-info">
          <div class="ai-context-item"><strong>Domain:</strong> <span class="ai-context-domain"></span></div>
          <div class="ai-context-item"><strong>Page:</strong> <span class="ai-context-title"></span></div>
          <div class="ai-context-item"><strong>URL:</strong> <span class="ai-context-url"></span></div>
        </div>
        <div class="ai-action-buttons">
          <button class="ai-btn ai-btn-feedback">Feedback</button>
          <button class="ai-btn ai-btn-summarize">Summarize Page</button>
        </div>
        <div class="ai-feedback-section" style="display: none;">
          <div class="ai-score-section">
            <label>Constructiveness Score:</label>
            <div class="ai-score-display"></div>
          </div>
          <div class="ai-feedback-points">
            <label>Feedback:</label>
            <div class="ai-feedback-list"></div>
          </div>
        </div>
        <div class="ai-rewrite-section" style="display: none;">
          <label>Suggested Rewrite:</label>
          <div class="ai-rewrite-text"></div>
          <div class="ai-rewrite-actions">
            <button class="ai-btn ai-btn-apply">Apply Rewrite</button>
            <button class="ai-btn ai-btn-copy-rewrite">Copy</button>
          </div>
        </div>
        <div class="ai-summary-section" style="display: none;">
          <label>Page Summary:</label>
          <div class="ai-summary-text"></div>
          <div class="ai-summary-actions">
            <button class="ai-btn ai-btn-copy-summary">Copy Summary</button>
          </div>
        </div>
      </div>
    </div>
  `;

  constructor() {
    this.state = {
      aiSidebar: null,
      selectedText: '',
      targetTextarea: null,
      rewriteText: '',
      isCollapsed: true
    };
    this.#initSidebar();
  }

  show(x, y, text, targetElement) {
    console.log('[ai-reply-helper] show', text.substring(0, 50) + '...', targetElement?.tagName);

    this.state.selectedText = text;
    this.state.targetTextarea = targetElement;

    // Update sidebar content
    this.state.aiSidebar.querySelector('.ai-text-preview').textContent = text.substring(0, 200) + (text.length > 200 ? '...' : '');

    // Populate context info
    this.state.aiSidebar.querySelector('.ai-context-domain').textContent = window.location.hostname;
    this.state.aiSidebar.querySelector('.ai-context-title').textContent = document.title.substring(0, 50) + (document.title.length > 50 ? '...' : '');
    this.state.aiSidebar.querySelector('.ai-context-url').textContent = window.location.href.substring(0, 60) + (window.location.href.length > 60 ? '...' : '');
  }


  #initSidebar() {
    if (this.state.aiSidebar) return;

    const aiSidebar = document.createElement('div');
    aiSidebar.id = 'ai-reply-helper-sidebar';
    aiSidebar.innerHTML = this.#createHTML();
    aiSidebar.classList.add('collapsed');

    this.state.aiSidebar = aiSidebar;

    document.body.appendChild(aiSidebar);

    // Event listeners
    aiSidebar.querySelector('.ai-sidebar-toggle').addEventListener('click', () => this.toggleSidebar());
    aiSidebar.querySelector('.ai-btn-feedback').addEventListener('click', () => this.#sendToAI());
    aiSidebar.querySelector('.ai-btn-summarize').addEventListener('click', () => this.#summarizePage());

    const applyBtn = aiSidebar.querySelector('.ai-btn-apply');
    const copyBtn = aiSidebar.querySelector('.ai-btn-copy-rewrite');
    const copySummaryBtn = aiSidebar.querySelector('.ai-btn-copy-summary');

    if (applyBtn) applyBtn.addEventListener('click', () => this.#applyRewrite());
    if (copyBtn) copyBtn.addEventListener('click', () => this.#copyRewrite());
    if (copySummaryBtn) copySummaryBtn.addEventListener('click', () => this.#copySummary());
  }

  toggleSidebar() {
    if (!this.state.aiSidebar) return;

    this.state.isCollapsed = !this.state.isCollapsed;
    this.state.aiSidebar.classList.toggle('collapsed', this.state.isCollapsed);

    const arrow = this.state.aiSidebar.querySelector('.ai-toggle-arrow');
    arrow.textContent = this.state.isCollapsed ? '▶' : '◀';
  }

  destroy() {
    console.log('[ai-reply-helper] destroy');
    if (this.state.aiSidebar) {
      this.state.aiSidebar.remove();
    }
    this.state = {
      aiSidebar: null,
      selectedText: '',
      targetTextarea: null,
      rewriteText: '',
      isCollapsed: true
    };
  }

  #sendToAI() {
    console.log('[ai-reply-helper] #sendToAI');
    const feedbackSection = this.state.aiSidebar.querySelector('.ai-feedback-section');
    const rewriteSection = this.state.aiSidebar.querySelector('.ai-rewrite-section');
    const feedbackBtn = this.state.aiSidebar.querySelector('.ai-btn-feedback');

    feedbackBtn.innerHTML = '<div class="ai-loading"><div class="ai-spinner"></div>Analyzing...</div>';
    feedbackBtn.disabled = true;

    feedbackSection.style.display = 'none';
    rewriteSection.style.display = 'none';

    const runtimeAPI = typeof browser !== 'undefined' ? browser : chrome;
    console.log('[ai-reply-helper] sending message to background script');
    runtimeAPI.runtime.sendMessage({
      action: 'sendToAI',
      text: this.state.selectedText,
      url: window.location.href,
      domain: window.location.hostname,
      title: document.title
    }, (response) => {
      feedbackBtn.innerHTML = 'Feedback';
      feedbackBtn.disabled = false;

      if (response.success) {
        this.#displayFeedback(response.result);
      } else {
        console.error('[ai-reply-helper] AI request failed:', response.error);
        this.#showError(response.error);
      }
    });
  }

  #displayFeedback(jsonResponse) {
    try {
      const data = JSON.parse(jsonResponse);

      // Display score
      const scoreDisplay = this.state.aiSidebar.querySelector('.ai-score-display');
      scoreDisplay.innerHTML = `<span class="ai-score ai-score-${data.score}">${data.score}/5</span>`;

      // Display feedback points
      const feedbackList = this.state.aiSidebar.querySelector('.ai-feedback-list');
      feedbackList.innerHTML = data.feedback.map(point => `<div class="ai-feedback-point">${point}</div>`).join('');

      // Show feedback section
      this.state.aiSidebar.querySelector('.ai-feedback-section').style.display = 'block';

      // Show rewrite section if available
      if (data.suggestedRewrite) {
        this.state.rewriteText = data.suggestedRewrite;
        const rewriteText = this.state.aiSidebar.querySelector('.ai-rewrite-text');
        rewriteText.textContent = data.suggestedRewrite;
        this.state.aiSidebar.querySelector('.ai-rewrite-section').style.display = 'block';
      }
    } catch (error) {
      console.error('[ai-reply-helper] Failed to parse JSON response:', error);
      console.error('[ai-reply-helper] Raw response was:', jsonResponse);
      this.#showError(`Failed to parse AI response: ${error.message}`);
    }
  }

  #showError(errorMessage) {
    const feedbackSection = this.state.aiSidebar.querySelector('.ai-feedback-section');
    feedbackSection.innerHTML = `<div class="ai-error">Error: ${errorMessage}</div>`;
    feedbackSection.style.display = 'block';
  }

  #applyRewrite() {
    console.log('[ai-reply-helper] #applyRewrite');
    if (this.state.targetTextarea && this.state.rewriteText) {
      const start = this.state.targetTextarea.selectionStart;
      const end = this.state.targetTextarea.selectionEnd;
      const fullText = this.state.targetTextarea.value;

      this.state.targetTextarea.value = fullText.substring(0, start) + this.state.rewriteText + fullText.substring(end);
      this.state.targetTextarea.focus();
      this.state.targetTextarea.setSelectionRange(start, start + this.state.rewriteText.length);

      // Don't destroy sidebar, just collapse it
      if (!this.state.isCollapsed) {
        this.toggleSidebar();
      }
    }
  }

  #copyRewrite() {
    console.log('[ai-reply-helper] #copyRewrite');
    if (this.state.rewriteText) {
      navigator.clipboard.writeText(this.state.rewriteText).then(() => {
        const btn = this.state.aiSidebar.querySelector('.ai-btn-copy-rewrite');
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 1000);
      });
    }
  }

  #summarizePage() {
    console.log('[ai-reply-helper] #summarizePage');
    const summarySection = this.state.aiSidebar.querySelector('.ai-summary-section');
    const feedbackSection = this.state.aiSidebar.querySelector('.ai-feedback-section');
    const rewriteSection = this.state.aiSidebar.querySelector('.ai-rewrite-section');
    const summarizeBtn = this.state.aiSidebar.querySelector('.ai-btn-summarize');

    // Hide other sections and show loading
    summarySection.style.display = 'none';
    feedbackSection.style.display = 'none';
    rewriteSection.style.display = 'none';

    summarizeBtn.innerHTML = '<div class="ai-loading"><div class="ai-spinner"></div>Summarizing...</div>';
    summarizeBtn.disabled = true;

    // Get all page text content (similar to Ctrl+A)
    const pageText = this.#extractPageText();
    
    // Expand sidebar if collapsed
    if (this.state.isCollapsed) {
      this.toggleSidebar();
    }

    const runtimeAPI = typeof browser !== 'undefined' ? browser : chrome;
    console.log('[ai-reply-helper] sending summarize request to background script');
    runtimeAPI.runtime.sendMessage({
      action: 'summarizePage',
      text: pageText,
      url: window.location.href,
      domain: window.location.hostname,
      title: document.title
    }, (response) => {
      summarizeBtn.innerHTML = 'Summarize Page';
      summarizeBtn.disabled = false;

      if (response.success) {
        this.#displaySummary(response.result);
      } else {
        console.error('[ai-reply-helper] Summarization failed:', response.error);
        this.#showSummaryError(response.error);
      }
    });
  }

  #extractPageText() {
    // Get main content text, similar to Ctrl+A but filtered
    const elementsToExtract = [
      'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
      'article', 'section', 'main', 'div.content', 
      'div.article', 'div.post', 'li', 'blockquote'
    ];
    
    let textContent = '';
    
    // Try to get main content first
    const mainContent = document.querySelector('main') || 
                       document.querySelector('article') || 
                       document.querySelector('.content') || 
                       document.querySelector('.article') || 
                       document.querySelector('.post') ||
                       document.body;
    
    if (mainContent) {
      // Extract text from common content elements
      elementsToExtract.forEach(selector => {
        const elements = mainContent.querySelectorAll(selector);
        elements.forEach(el => {
          const text = el.textContent?.trim();
          if (text && text.length > 20) { // Filter out very short snippets
            textContent += text + '\n\n';
          }
        });
      });
    }
    
    // Fallback to document.body if no meaningful content found
    if (textContent.length < 500) {
      textContent = document.body.textContent || document.body.innerText || '';
    }
    
    // Clean up and limit length
    textContent = textContent
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/\n\s*\n/g, '\n\n') // Clean up multiple newlines
      .trim();
    
    // Limit to reasonable size (roughly 8000 words/50k chars)
    if (textContent.length > 50000) {
      textContent = textContent.substring(0, 50000) + '...';
    }
    
    return textContent;
  }

  #displaySummary(summary) {
    const summaryText = this.state.aiSidebar.querySelector('.ai-summary-text');
    summaryText.textContent = summary;
    
    // Show summary section
    this.state.aiSidebar.querySelector('.ai-summary-section').style.display = 'block';
  }

  #showSummaryError(errorMessage) {
    const summarySection = this.state.aiSidebar.querySelector('.ai-summary-section');
    summarySection.innerHTML = `<div class="ai-error">Error: ${errorMessage}</div>`;
    summarySection.style.display = 'block';
  }

  #copySummary() {
    console.log('[ai-reply-helper] #copySummary');
    const summaryText = this.state.aiSidebar.querySelector('.ai-summary-text').textContent;
    if (summaryText) {
      navigator.clipboard.writeText(summaryText).then(() => {
        const btn = this.state.aiSidebar.querySelector('.ai-btn-copy-summary');
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 1000);
      });
    }
  }
}

const sidebarManager = new SidebarManager();

function isEditableElement(element) {
  return element && (
    element.tagName === 'TEXTAREA' ||
    element.isContentEditable ||
    (element.tagName === 'INPUT' && ['text', 'email', 'password', 'search', 'url'].includes(element.type))
  );
}

function syncDraft(e) {
  const selection = window.getSelection();
  let selectedText = '';
  let targetElement = null;
  let rect = null;

  // Check if there's a text selection
  if (selection && selection.toString().trim()) {
    selectedText = selection.toString().trim();
    if (selection.rangeCount > 0) {
      rect = selection.getRangeAt(0).getBoundingClientRect();
      targetElement = selection.anchorNode?.parentElement;
    }
  }
  // Check if focus is on an editable element
  else if (document.activeElement && isEditableElement(document.activeElement)) {
    targetElement = document.activeElement;
    rect = targetElement.getBoundingClientRect();

    // Get the current text content from the editable element
    if (targetElement.tagName === 'TEXTAREA' || targetElement.tagName === 'INPUT') {
      selectedText = targetElement.value;
    } else if (targetElement.isContentEditable) {
      selectedText = targetElement.textContent || targetElement.innerText;
    }
  }
  // If focus moved to non-editable but we have existing content, preserve it
  else if (sidebarManager.state.selectedText && !isEditableElement(document.activeElement)) {
    // Don't clear the sidebar content, just return to keep existing text
    return;
  }

  // Show sidebar if we have text and target element
  if (selectedText && targetElement && rect) {
    sidebarManager.show(rect.right + 10, rect.top, selectedText, targetElement);
  }
}

// Comprehensive event listeners for draft sync - idempotent function
['selectionchange', 'focusin', 'click', 'keyup'].forEach(event => {
  document.addEventListener(event, syncDraft);
});

// Add keyboard shortcut listener for Cmd+B (or Ctrl+B on non-Mac)
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
    e.preventDefault();
    sidebarManager.toggleSidebar();
  }
});