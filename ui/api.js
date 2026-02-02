// ui/api.js
// Minimal API wrapper to unblock the build and allow dashboard initialization.

export async function apiGet(path) {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`API GET failed: ${path} (${res.status})`);
  }
  return res.json();
}

export async function apiPost(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`API POST failed: ${path} (${res.status})`);
  }
  return res.json();
}

// Optional: SSE helper for /api/events/stream
export function connectEventStream(path, onMessage) {
  const evtSource = new EventSource(path);
  evtSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (err) {
      console.error("SSE parse error:", err);
    }
  };
  return evtSource;
}
