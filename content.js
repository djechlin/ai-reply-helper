class SidebarManager {
  #createElements = () => {
    const sidebar = document.createElement('div');
    
    // Create toggle
    const toggle = document.createElement('div');
    toggle.className = 'ai-sidebar-toggle';
    const arrow = document.createElement('span');
    arrow.className = 'ai-toggle-arrow';
    arrow.textContent = '◀';
    toggle.appendChild(arrow);
    
    // Create content container
    const content = document.createElement('div');
    content.className = 'ai-sidebar-content';
    
    // Create header
    const header = document.createElement('div');
    header.className = 'ai-sidebar-header';
    const headerSpan = document.createElement('span');
    headerSpan.textContent = 'AI Reply Helper';
    header.appendChild(headerSpan);
    
    // Create body
    const body = document.createElement('div');
    body.className = 'ai-sidebar-body';
    
    // Selected text section
    const selectedTextDiv = document.createElement('div');
    selectedTextDiv.className = 'ai-selected-text';
    const selectedLabel = document.createElement('label');
    selectedLabel.textContent = 'Selected Text:';
    const textPreview = document.createElement('div');
    textPreview.className = 'ai-text-preview';
    selectedTextDiv.appendChild(selectedLabel);
    selectedTextDiv.appendChild(textPreview);
    
    // Context info
    const contextInfo = document.createElement('div');
    contextInfo.className = 'ai-context-info';
    
    const domainItem = document.createElement('div');
    domainItem.className = 'ai-context-item';
    const domainStrong = document.createElement('strong');
    domainStrong.textContent = 'Domain:';
    const domainSpan = document.createElement('span');
    domainSpan.className = 'ai-context-domain';
    domainItem.appendChild(domainStrong);
    domainItem.appendChild(document.createTextNode(' '));
    domainItem.appendChild(domainSpan);
    
    const pageItem = document.createElement('div');
    pageItem.className = 'ai-context-item';
    const pageStrong = document.createElement('strong');
    pageStrong.textContent = 'Page:';
    const pageSpan = document.createElement('span');
    pageSpan.className = 'ai-context-title';
    pageItem.appendChild(pageStrong);
    pageItem.appendChild(document.createTextNode(' '));
    pageItem.appendChild(pageSpan);
    
    const urlItem = document.createElement('div');
    urlItem.className = 'ai-context-item';
    const urlStrong = document.createElement('strong');
    urlStrong.textContent = 'URL:';
    const urlSpan = document.createElement('span');
    urlSpan.className = 'ai-context-url';
    urlItem.appendChild(urlStrong);
    urlItem.appendChild(document.createTextNode(' '));
    urlItem.appendChild(urlSpan);
    
    contextInfo.appendChild(domainItem);
    contextInfo.appendChild(pageItem);
    contextInfo.appendChild(urlItem);
    
    // Action buttons
    const actionButtons = document.createElement('div');
    actionButtons.className = 'ai-action-buttons';
    const feedbackBtn = document.createElement('button');
    feedbackBtn.className = 'ai-btn ai-btn-feedback';
    feedbackBtn.textContent = 'Feedback';
    const summarizeBtn = document.createElement('button');
    summarizeBtn.className = 'ai-btn ai-btn-summarize';
    summarizeBtn.textContent = 'Summarize Page';
    actionButtons.appendChild(feedbackBtn);
    actionButtons.appendChild(summarizeBtn);
    
    // Results container
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'ai-results-container';
    
    // Feedback section
    const feedbackSection = document.createElement('div');
    feedbackSection.className = 'ai-feedback-section';
    feedbackSection.style.display = 'none';
    
    const scoreSection = document.createElement('div');
    scoreSection.className = 'ai-score-section';
    const scoreLabel = document.createElement('label');
    scoreLabel.textContent = 'Constructiveness Score:';
    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'ai-score-display';
    scoreSection.appendChild(scoreLabel);
    scoreSection.appendChild(scoreDisplay);
    
    const feedbackPoints = document.createElement('div');
    feedbackPoints.className = 'ai-feedback-points';
    const feedbackLabel = document.createElement('label');
    feedbackLabel.textContent = 'Feedback:';
    const feedbackList = document.createElement('div');
    feedbackList.className = 'ai-feedback-list';
    feedbackPoints.appendChild(feedbackLabel);
    feedbackPoints.appendChild(feedbackList);
    
    feedbackSection.appendChild(scoreSection);
    feedbackSection.appendChild(feedbackPoints);
    
    // Rewrite section
    const rewriteSection = document.createElement('div');
    rewriteSection.className = 'ai-rewrite-section';
    rewriteSection.style.display = 'none';
    const rewriteLabel = document.createElement('label');
    rewriteLabel.textContent = 'Suggested Rewrite:';
    const rewriteText = document.createElement('div');
    rewriteText.className = 'ai-rewrite-text';
    const rewriteActions = document.createElement('div');
    rewriteActions.className = 'ai-rewrite-actions';
    const applyBtn = document.createElement('button');
    applyBtn.className = 'ai-btn ai-btn-apply';
    applyBtn.textContent = 'Apply Rewrite';
    const copyBtn = document.createElement('button');
    copyBtn.className = 'ai-btn ai-btn-copy-rewrite';
    copyBtn.textContent = 'Copy';
    rewriteActions.appendChild(applyBtn);
    rewriteActions.appendChild(copyBtn);
    rewriteSection.appendChild(rewriteLabel);
    rewriteSection.appendChild(rewriteText);
    rewriteSection.appendChild(rewriteActions);
    
    // Summary section
    const summarySection = document.createElement('div');
    summarySection.className = 'ai-summary-section';
    summarySection.style.display = 'none';
    const summaryLabel = document.createElement('label');
    summaryLabel.textContent = 'Page Summary:';
    const summaryText = document.createElement('div');
    summaryText.className = 'ai-summary-text';
    const summaryActions = document.createElement('div');
    summaryActions.className = 'ai-summary-actions';
    const copySummaryBtn = document.createElement('button');
    copySummaryBtn.className = 'ai-btn ai-btn-copy-summary';
    copySummaryBtn.textContent = 'Copy Summary';
    summaryActions.appendChild(copySummaryBtn);
    summarySection.appendChild(summaryLabel);
    summarySection.appendChild(summaryText);
    summarySection.appendChild(summaryActions);
    
    resultsContainer.appendChild(feedbackSection);
    resultsContainer.appendChild(rewriteSection);
    resultsContainer.appendChild(summarySection);
    
    // Assemble everything
    body.appendChild(selectedTextDiv);
    body.appendChild(contextInfo);
    body.appendChild(actionButtons);
    body.appendChild(resultsContainer);
    
    content.appendChild(header);
    content.appendChild(body);
    
    sidebar.appendChild(toggle);
    sidebar.appendChild(content);
    
    return sidebar;
  };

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
    
    // Check API key and update button states
    this.#checkApiKeyAndUpdateButtons();
  }


  #initSidebar() {
    if (this.state.aiSidebar) return;

    const aiSidebar = this.#createElements();
    aiSidebar.id = 'ai-reply-helper-sidebar';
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

  #checkApiKeyAndUpdateButtons() {
    const storageAPI = typeof browser !== 'undefined' ? browser : chrome;
    storageAPI.storage.sync.get(['apiKey'], (result) => {
      const hasApiKey = result.apiKey && result.apiKey.trim() !== '';
      const feedbackBtn = this.state.aiSidebar.querySelector('.ai-btn-feedback');
      const summarizeBtn = this.state.aiSidebar.querySelector('.ai-btn-summarize');
      
      if (!hasApiKey) {
        feedbackBtn.disabled = true;
        feedbackBtn.textContent = 'Configure API Key';
        feedbackBtn.title = 'Right-click extension icon → Options to add your Anthropic API key';
        
        summarizeBtn.disabled = true;
        summarizeBtn.textContent = 'Configure API Key';
        summarizeBtn.title = 'Right-click extension icon → Options to add your Anthropic API key';
        
        // Show single clear error message
        this.#showError('Please configure your Anthropic API key in extension settings.');
      } else {
        feedbackBtn.disabled = false;
        feedbackBtn.textContent = 'Feedback';
        feedbackBtn.title = '';
        
        summarizeBtn.disabled = false;
        summarizeBtn.textContent = 'Summarize Page';
        summarizeBtn.title = '';
        
        // Clear any existing error
        const feedbackSection = this.state.aiSidebar.querySelector('.ai-feedback-section');
        if (feedbackSection.innerHTML.includes('No API key configured')) {
          feedbackSection.style.display = 'none';
        }
      }
    });
  }

  #sendToAI() {
    console.log('[ai-reply-helper] #sendToAI');
    const feedbackSection = this.state.aiSidebar.querySelector('.ai-feedback-section');
    const rewriteSection = this.state.aiSidebar.querySelector('.ai-rewrite-section');
    const feedbackBtn = this.state.aiSidebar.querySelector('.ai-btn-feedback');

    feedbackBtn.innerHTML = '';
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'ai-loading';
    const spinner = document.createElement('div');
    spinner.className = 'ai-spinner';
    loadingDiv.appendChild(spinner);
    loadingDiv.appendChild(document.createTextNode('Analyzing...'));
    feedbackBtn.appendChild(loadingDiv);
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
      feedbackBtn.textContent = 'Feedback';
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
      scoreDisplay.innerHTML = '';
      const scoreSpan = document.createElement('span');
      scoreSpan.className = `ai-score ai-score-${data.score}`;
      scoreSpan.textContent = `${data.score}/5`;
      scoreDisplay.appendChild(scoreSpan);

      // Display feedback points
      const feedbackList = this.state.aiSidebar.querySelector('.ai-feedback-list');
      feedbackList.innerHTML = '';
      data.feedback.forEach(point => {
        const pointDiv = document.createElement('div');
        pointDiv.className = 'ai-feedback-point';
        pointDiv.textContent = point;
        feedbackList.appendChild(pointDiv);
      });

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
    feedbackSection.innerHTML = '';
    const errorDiv = document.createElement('div');
    errorDiv.className = 'ai-error';
    errorDiv.textContent = `Error: ${errorMessage}`;
    feedbackSection.appendChild(errorDiv);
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

    summarizeBtn.innerHTML = '';
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'ai-loading';
    const spinner = document.createElement('div');
    spinner.className = 'ai-spinner';
    loadingDiv.appendChild(spinner);
    loadingDiv.appendChild(document.createTextNode('Summarizing...'));
    summarizeBtn.appendChild(loadingDiv);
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
      summarizeBtn.textContent = 'Summarize Page';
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
    summarySection.innerHTML = '';
    const errorDiv = document.createElement('div');
    errorDiv.className = 'ai-error';
    errorDiv.textContent = `Error: ${errorMessage}`;
    summarySection.appendChild(errorDiv);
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