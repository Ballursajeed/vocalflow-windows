
let isRecording = false;
let mediaRecorder = null;
let deepgramLive = null;
let transcript = '';

const recordBtn = document.getElementById('recordBtn');
const statusEl = document.getElementById('status');
const transcriptEl = document.getElementById('transcript');
const statusDot = document.getElementById('statusDot');
const deepgramBalanceEl = document.getElementById('deepgramBalance');
const groqBalanceEl = document.getElementById('groqBalance');
const refreshBtn = document.getElementById('refreshBtn');

// Load balances on start
async function loadBalances() {
  deepgramBalanceEl.textContent = '...';
  groqBalanceEl.textContent = '...';
  const balances = await window.api.getBalances();
  deepgramBalanceEl.textContent = `$${balances.deepgram}`;
  groqBalanceEl.textContent = balances.groq === 'Free tier' ? 'Free' : `$${balances.groq}`;
}

loadBalances();
refreshBtn.addEventListener('click', loadBalances);

// Get config
async function getConfig() {
  return await window.api.getConfig();
}

// Start recording
async function startRecording() {
  if (isRecording) return;
  isRecording = true;
  transcript = '';
  transcriptEl.textContent = 'Listening...';
  recordBtn.classList.add('recording');
  statusEl.textContent = '🔴 Recording...';
  statusEl.classList.add('recording');
  statusDot.style.background = '#e94560';
  window.api.setRecordingStatus(true);

  try {
    const config = await getConfig();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    mediaRecorder = new MediaRecorder(stream);
    const audioChunks = [];

    const ws = new WebSocket(
      `wss://api.deepgram.com/v1/listen?model=nova-2&language=en-IN&smart_format=true&interim_results=true`,
      ['token', config.deepgramKey]
    );

    ws.onopen = () => {
      mediaRecorder.addEventListener('dataavailable', (event) => {
        if (event.data.size > 0 && ws.readyState === 1) {
          ws.send(event.data);
        }
      });
      mediaRecorder.start(250);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const text = data.channel?.alternatives?.[0]?.transcript || '';
      if (data.is_final && text) {
        transcript += text + ' ';
        transcriptEl.textContent = transcript;
      }
    };

    ws.onerror = (err) => console.error('WebSocket error:', err);

    // Store ws reference for stopping
    window._deepgramWs = ws;

  } catch (err) {
    console.error('Mic error:', err);
    statusEl.textContent = '❌ Microphone access denied';
    isRecording = false;
    recordBtn.classList.remove('recording');
  }
}


// Stop recording
function stopRecording() {
  if (!isRecording) return;
  isRecording = false;
  recordBtn.classList.remove('recording');
  statusEl.classList.remove('recording');
  statusDot.style.background = '#4ecca3';
  window.api.setRecordingStatus(false);

  if (mediaRecorder) {
    mediaRecorder.stop();
    mediaRecorder.stream.getTracks().forEach(t => t.stop());
    mediaRecorder = null;
  }

  if (window._deepgramWs) {
    window._deepgramWs.close();
    window._deepgramWs = null;
  }

  if (transcript.trim()) {
    navigator.clipboard.writeText(transcript.trim());
    statusEl.textContent = '✅ Text copied! Paste anywhere with Ctrl+V';
  } else {
    statusEl.textContent = 'Click to record or hold Space';
  }
}

// Click to toggle
recordBtn.addEventListener('click', () => {
  if (isRecording) stopRecording();
  else startRecording();
});

// Hold Space to record
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !e.repeat) {
    e.preventDefault();
    if (!isRecording) startRecording();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (isRecording) stopRecording();
  }
});