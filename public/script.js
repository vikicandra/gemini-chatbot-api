const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversationHistory = [];

/**
 * Appends a new message to the chat box UI.
 * @param {string} sender - The sender of the message, 'user' or 'bot'.
 * @param {string} text - The content of the message.
 * @returns {HTMLElement} The created message element, to allow for later updates.
 */
function appendMessage(sender, text) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', sender);
  messageElement.textContent = text;
  chatBox.appendChild(messageElement);
  // Scroll to the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageElement;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // 1. Add the user's message to the chat box and history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', content: userMessage });
  input.value = '';

  // 2. Show a temporary "Thinking..." bot message
  const thinkingMessageElement = appendMessage('bot', 'Gemini is thinking...');

  try {
    // 3. Send the entire conversation history to the backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: conversationHistory }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.result;

    // 4. Replace "Thinking..." with the AI's actual reply
    if (aiResponse) {
      thinkingMessageElement.textContent = aiResponse;
      conversationHistory.push({ role: 'model', content: aiResponse });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error fetching AI response:', error);
    thinkingMessageElement.textContent = 'Failed to get response from server.';
  }
});
