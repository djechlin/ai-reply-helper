const runtimeAPI = typeof browser !== 'undefined' ? browser : chrome;
const storageAPI = typeof browser !== 'undefined' ? browser : chrome;

runtimeAPI.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'sendToAI') {
    handleAIRequest(request, sendResponse);
    return true; // Keep the message channel open for async response
  }
});

async function handleAIRequest(request, sendResponse) {
  console.log('[ai-reply-helper bg] handleAPIRequest.');
  try {
    const { text, type, url, domain, title } = request;
    let prompt = '';
    
    const contextInfo = `Context: This text is from ${domain} (${title})${url ? ` at ${url}` : ''}.\n\n`;
    
    switch (type) {
      case 'critique':
        prompt = `${contextInfo}Please provide constructive critique of the following text, focusing on clarity, tone, grammar, and effectiveness. Consider the context of where this text will be used:\n\n${text}`;
        break;
      case 'rewrite':
        prompt = `${contextInfo}Please rewrite the following text to be clearer, more professional, and more effective for this context:\n\n${text}`;
        break;
      case 'improve':
        prompt = `${contextInfo}Please improve the following text by making it more engaging, clear, and well-structured for this platform/context:\n\n${text}`;
        break;
      default:
        throw new Error('Unknown action type');
    }
    
    const response = await callAnthropicAPI(prompt);
    
    sendResponse({
      success: true,
      result: response
    });
  } catch (error) {
    console.log('[ai-reply-helper bg] caught error', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

async function callAnthropicAPI(prompt) {
  const apiKey = await getApiKey();
  const model = await getModel();

  console.log('call anthro api', apiKey);
  
  if (!apiKey) {
    throw new Error('API key not configured. Please add your Anthropic API key in the extension settings.');
  }
  

  console.log('[ai-reply-helper bg] posting');
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-dangerous-direct-browser-access': 'true',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: model,
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: prompt
        }]
      })
    });
    
    console.log('[ai-reply-helper bg] is ok?', response.ok);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`API Error: ${error.error?.message || response.statusText}`);
    }
    
    const data = await response.json();
    return data.content[0].text;
    
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }
    throw error;
  }
}

// Options/settings management
runtimeAPI.runtime.onInstalled.addListener(() => {
  storageAPI.storage.sync.set({
    apiKey: '',
    model: 'claude-sonnet-4-20250514'
  });
});

// Function to get API key from storage
function getApiKey() {
  return new Promise((resolve) => {
    resolve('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');
    // storageAPI.storage.sync.get(['apiKey'], (result) => {
    //   resolve(result.apiKey);
    // });
  });
}

// Function to get model from storage
function getModel() {
  return new Promise((resolve) => {
    storageAPI.storage.sync.get(['model'], (result) => {
      resolve(result.model || 'claude-sonnet-4-20250514');
    });
  });
}

// Context menu integration (optional)
runtimeAPI.runtime.onInstalled.addListener(() => {
  if (runtimeAPI.contextMenus) {
    runtimeAPI.contextMenus.create({
      id: 'ai-reply-helper',
      title: 'Send to AI Reply Helper',
      contexts: ['selection']
    });
  }
});

if (runtimeAPI.contextMenus) {
  runtimeAPI.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'ai-reply-helper') {
      runtimeAPI.tabs.sendMessage(tab.id, {
        action: 'showPopupFromContext',
        text: info.selectionText
      });
    }
  });
}