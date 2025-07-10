/**
 * AI Reply Helper Background Script
 * 
 * MESSAGE CONTRACT:
 * Content -> Background: {
 *   action: 'sendToAI',
 *   text: string,           // Selected text to analyze
 *   url: string,            // Current page URL
 *   domain: string,         // Current domain (e.g., 'reddit.com')
 *   title: string           // Page title
 * }
 * 
 * Background -> Content: {
 *   success: boolean,
 *   result?: string,        // JSON string response from AI
 *   error?: string          // Error message if failed
 * }
 * 
 * AI RESPONSE FORMAT (JSON):
 * {
 *   "score": number,                    // 1-5 constructiveness score
 *   "feedback": string[],               // Array of feedback points with ✓/❌/• prefixes
 *   "suggestedRewrite": string | null   // Rewrite suggestion (only if score <= 3)
 * }
 */

const runtimeAPI = typeof browser !== 'undefined' ? browser : chrome;
const storageAPI = typeof browser !== 'undefined' ? browser : chrome;

runtimeAPI.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'sendToAI') {
    handleAIRequest(request, sendResponse);
    return true; // Keep the message channel open for async response
  } else if (request.action === 'summarizePage') {
    handleSummarizeRequest(request, sendResponse);
    return true; // Keep the message channel open for async response
  }
});

async function handleSummarizeRequest(request, sendResponse) {
  console.log('[ai-reply-helper bg] handleSummarizeRequest.');
  try {
    const { text, url, domain, title } = request;
    
    const contextInfo = `Context: Summarizing page content from ${domain} (${title})${url ? ` at ${url}` : ''}.

`;
    
    const systemPrompt = `You are a helpful assistant that provides concise summaries of articles. The user prefers the format of one sentence that captures the thesis, with about 3 bullet points containing short sentences that flesh out the topic. Concision is paramount.`;
    
    const prompt = `${contextInfo}\n\n
Page content:
${text}`;
    
    const response = await callAnthropicAPI(prompt, systemPrompt);
    
    sendResponse({
      success: true,
      result: response.trim()
    });
  } catch (error) {
    console.log('[ai-reply-helper bg] caught error in summarize', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

async function handleAIRequest(request, sendResponse) {
  console.log('[ai-reply-helper bg] handleAPIRequest.');
  try {
    const { text, url, domain, title } = request;
    
    const contextInfo = `Context: This text is from ${domain} (${title})${url ? ` at ${url}` : ''}.\n\n`;
    
    const systemPrompt = `You are a helpful assistant that provides constructive feedback on online communication. Your goal is to help users communicate more effectively while being uplifting, constructive, and appropriate for the platform context. If the user is discussing politics, racism, war, etc., it's very important they commit to being persuasive through active listening and not talking down to the other person, even when angry. Always respond with valid JSON only.

TONE MATCHING EXAMPLES:
Casual/Fun tone:
- "it's kinda ridic to say everyone in Le Sserafim is better than Lia" → "I stan Itzy because they're all such great dancers and I love Lia's style."
- "LOL no way, that's ridic" → "That's a little ridic but I gotcha"

Professional tone:
- "Need help figuring out this thing with the API" → "Hello! I'm a new user to the API, I have basic queries working but I can't tell whether this advanced functionality is available or not"

Key principle: Match the user's tone (fun→fun, professional→professional) while making it more constructive and positive.`;
    
    const prompt = `${contextInfo}Please analyze the following text and provide feedback in this exact JSON format:

{
  "score": 1-5,
  "feedback": [
    "✅ positive point",
    "❌ negative point", 
    "• neutral/constructive point"
  ],
  "suggestedRewrite": "rewritten version (only if score <= 3, otherwise null)"
}

Guidelines:
- Score 1-5 (5=excellent, constructive communication)
- At least one positive (✅) and one negative (❌) point
- Consider platform context (Reddit=fun/casual, Slack=professional/warm, email=formal)
- Match user's voice level but make it more constructive
- For rewrites: preserve user's energy/style but make it uplifting and non-argumentative

Text to analyze: ${text}`;
    
    const response = await callAnthropicAPI(prompt, systemPrompt);
    
    // Clean the response to remove markdown code blocks if present
    const cleanedResponse = response.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
    
    sendResponse({
      success: true,
      result: cleanedResponse
    });
  } catch (error) {
    console.log('[ai-reply-helper bg] caught error', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

async function callAnthropicAPI(prompt, systemPrompt = null) {
  const apiKey = await getApiKey();
  const model = 'claude-sonnet-4-20250514'; // Hardcoded for speed

  console.log('call anthro api', apiKey);
  
  if (!apiKey) {
    throw new Error('API key not configured. Please add your Anthropic API key in the extension settings.');
  }
  

  console.log('[ai-reply-helper bg] posting');
  try {
    const requestBody = {
      model: model,
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: prompt
      }]
    };

    if (systemPrompt) {
      requestBody.system = systemPrompt;
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-dangerous-direct-browser-access': 'true',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(requestBody)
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