export async function proxyFetch(endpoint: string, data: any) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const message = errData.error || 'Proxy request failed';
    throw new Error(message);
  }
  return response.json();
}
