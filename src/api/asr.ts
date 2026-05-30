interface AsrResponse {
  text: string;
}

/**
 * Send audio blob to backend ASR proxy for speech-to-text.
 * The backend handles the actual ASR API call, keeping API keys server-side.
 */
export async function speechToText(audioBlob: Blob): Promise<string> {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.wav');

  const token = localStorage.getItem('auth_access_token');
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch('/api/voice/asr', {
    method: 'POST',
    headers,
    body: formData,
  });

  const json = await res.json() as { code: number; data?: AsrResponse; message?: string };

  if (json.code !== 0 || !json.data?.text) {
    throw new Error(json.message || 'ASR 识别失败');
  }

  return json.data.text;
}

/**
 * Request microphone permission and create a MediaRecorder stream.
 */
export async function requestMicrophone(): Promise<{
  stream: MediaStream;
  stop: () => void;
}> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  return {
    stream,
    stop: () => stream.getTracks().forEach(t => t.stop()),
  };
}

/**
 * Record audio from a MediaStream and return a blob on stop.
 */
export function recordAudioChunk(
  stream: MediaStream,
  onChunk: (chunk: Blob) => void,
): { stop: () => Promise<Blob> } {
  const chunks: BlobPart[] = [];
  const mediaRecorder = new MediaRecorder(stream, {
    mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : 'audio/webm',
  });

  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) {
      chunks.push(e.data);
      onChunk(e.data);
    }
  };

  mediaRecorder.start(250);

  const stop = (): Promise<Blob> =>
    new Promise((resolve) => {
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mediaRecorder.mimeType });
        resolve(blob);
      };
      mediaRecorder.stop();
    });

  return { stop };
}
