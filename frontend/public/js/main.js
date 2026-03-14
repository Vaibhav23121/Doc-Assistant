

//File Input Label Update
const fileInput = document.getElementById('fileInput');
if (fileInput) {
  fileInput.addEventListener('change', function () {
    const label = document.getElementById('fileLabel');
    label.textContent = this.files[0] ? this.files[0].name : 'Choose a file...';
  });
}

async function uploadDocument() {
  const fileInput = document.getElementById('fileInput');
  const statusEl  = document.getElementById('uploadStatus');
  const progressBar  = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const uploadBtn = document.getElementById('uploadBtn');

  if (!fileInput.files[0]) {
    showStatus('Please select a file first', 'error');
    return;
  }

  const formData = new FormData();
  formData.append('document', fileInput.files[0]);

  // Show progress bar
  progressBar.style.display = 'block';
  progressFill.style.width = '30%';
  uploadBtn.disabled = true;
  uploadBtn.textContent = 'Processing...';
  showStatus('Uploading and extracting text...', 'success');

  try {
    const response = await fetch('/api/documents/upload', {
      method: 'POST',
      body: formData,
    });

    progressFill.style.width = '80%';
    const data = await response.json();
    progressFill.style.width = '100%';

    if (data.success) {
      showStatus(`✅ "${data.data.originalName}" uploaded! ${data.data.totalChunks} chunks created. Reloading...`, 'success');
      setTimeout(() => window.location.reload(), 1500);
    } else {
      showStatus(` Error: ${data.error}`, 'error');
      progressBar.style.display = 'none';
      uploadBtn.disabled = false;
      uploadBtn.textContent = 'Upload & Process';
    }
  } catch (err) {
    showStatus('Upload failed. Is the server running?', 'error');
    progressBar.style.display = 'none';
    uploadBtn.disabled = false;
    uploadBtn.textContent = 'Upload & Process';
  }
}

function showStatus(message, type) {
  const el = document.getElementById('uploadStatus');
  if (!el) return;
  el.style.display = 'block';
  el.className = `alert alert--${type}`;
  el.textContent = message;
}

// ─── Delete Document ──────────────────────────────────────────────────────────
async function deleteDocument(id, btn) {
  if (!confirm('Delete this document?')) return;
  try {
    const response = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    const data = await response.json();
    if (data.success) {
      // Remove the card from DOM without reloading
      btn.closest('.doc-card').remove();
    } else {
      alert('Failed to delete: ' + data.error);
    }
  } catch (err) {
    alert('Delete failed');
  }
}

//Set example question 
function setQuestion(btn) {
  const input = document.getElementById('questionInput');
  if (input) {
    input.value = btn.textContent;
    input.focus();
  }
}

function handleKeyDown(event) {
  // Enter sends, Shift+Enter adds new line
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendQuestion();
  }
}

//Chat: Send question
async function sendQuestion() {
  const input     = document.getElementById('questionInput');
  const sendBtn   = document.getElementById('sendBtn');
  const messages  = document.getElementById('chatMessages');
  const docData   = document.getElementById('docData');

  if (!input || !docData) return;

  const question = input.value.trim();
  const docId    = docData.dataset.id;

  if (!question) return;

  // Add user message to chat
  appendMessage(question, 'user');
  input.value = '';
  sendBtn.disabled = true;

  // Add loading indicator
  const loadingId = appendMessage('Thinking...', 'loading');

  // Update context panel
  document.getElementById('contextContent').innerHTML = '<p class="context-empty">Searching document...</p>';

  try {
    const response = await fetch(`/api/documents/${docId}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });

    const data = await response.json();

    // Remove loading message
    removeMessage(loadingId);

    if (data.success) {
      // Show AI answer
      appendMessage(data.data.answer, 'ai');

      
      showContext(data.data.context_used);
    } else {
      appendMessage('Sorry, something went wrong: ' + data.error, 'ai');
    }
  } catch (err) {
    removeMessage(loadingId);
    appendMessage('Failed to get answer. Please try again.', 'ai');
  }

  sendBtn.disabled = false;
  messages.scrollTop = messages.scrollHeight;
}

function appendMessage(text, type) {
  const messages = document.getElementById('chatMessages');
  const id = 'msg-' + Date.now();

  const avatar = type === 'user' ? '👤' : '🔬';

  const div = document.createElement('div');
  div.className = `message message--${type}`;
  div.id = id;
  div.innerHTML = `
    <div class="message-avatar">${avatar}</div>
    <div class="message-body">
      <div class="message-text">${text}</div>
    </div>
  `;

  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
  return id;
}

// Remove a message
function removeMessage(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

//Show context chunks in side panel 
function showContext(chunks) {
  const panel = document.getElementById('contextContent');
  if (!panel || !chunks || chunks.length === 0) return;

  panel.innerHTML = chunks.map((chunk, i) => `
    <div class="context-chunk">
      <div class="context-chunk-label">Chunk ${i + 1}</div>
      ${chunk}
    </div>
  `).join('');
}
