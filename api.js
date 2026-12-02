export async function apiRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 204) return {};
  let payload;
  try { payload = await response.json(); }
  catch { throw new Error('استجابة غير صالحة من الخادم. حاول لاحقاً.'); }
  if (!response.ok) {
    const error = new Error(payload.error || 'تعذّر إكمال الطلب. حاول لاحقاً.');
    error.status = response.status;
    throw error;
  }
  return payload;
}
