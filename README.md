# AI Reply Helper Browser Extension

A Firefox (and Chrome) browser extension that allows you to highlight text in textareas and send it to Claude for critique, rewriting, or improvement.

## Features

- **Text Selection**: Highlight any text in textareas, input fields, or contentEditable elements
- **AI Integration**: Send selected text to Claude for critique, rewriting, or improvement
- **In-place Editing**: Replace the original text with AI suggestions or copy the response
- **Clean UI**: Popup interface that appears near your selection

## Installation

### Firefox
1. Open Firefox and go to `about:debugging`
2. Click "This Firefox"
3. Click "Load Temporary Add-on"
4. Select the `manifest.json` file from this directory

### Chrome
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select this directory

## Setup

1. After installation, right-click the extension icon and select "Options"
2. Enter your Anthropic API key (get one from [console.anthropic.com](https://console.anthropic.com/))
3. Choose your preferred Claude model
4. Save settings

## Usage

1. Navigate to any website with text inputs (Gmail, Twitter, forums, etc.)
2. Highlight text in a textarea or input field
3. A popup will appear with three options:
   - **Critique**: Get constructive feedback on your text
   - **Rewrite**: Get a rewritten version of your text
   - **Improve**: Get an improved version focusing on clarity and engagement
4. Click "Replace Original" to replace your text or "Copy" to copy the AI response

## Files Structure

- `manifest.json` - Extension manifest for Firefox/Chrome
- `content.js` - Content script that handles text selection and popup
- `content.css` - Styling for the popup interface
- `background.js` - Background script for API communication
- `options.html/js` - Settings page for API key configuration

## Current Implementation Status

✅ **Completed:**
- Text selection detection in textareas and input fields
- Popup UI with critique/rewrite/improve options
- Text replacement functionality
- Settings page for API key configuration
- Basic styling and animations

🔄 **Needs Implementation:**
- Actual Anthropic API integration (currently using placeholder)
- Error handling for API failures
- Rate limiting and request queuing
- Chrome manifest v3 support

## API Integration

The extension currently uses a placeholder API response. To enable real Claude integration:

1. Replace the `callAnthropicAPI` function in `background.js` with actual API calls
2. Add proper error handling and rate limiting
3. Implement authentication using the stored API key

## Development Notes

- The extension uses Manifest V2 for broader compatibility
- Content script injection works on all URLs
- Popup positioning adapts to screen boundaries
- Keyboard shortcuts: ESC to close popup
- Click outside popup to dismiss