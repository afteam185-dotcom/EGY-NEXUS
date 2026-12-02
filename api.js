export async function apiRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  let payload;
  try { payload = await response.json(); }
  catch { throw new Error('استجابة غير صالحة من الخادم. حاول لاحقاً.'); }
  if (!response.ok) throw new Error(payload.error || 'تعذّر إكمال الطلب. حاول لاحقاً.');
  return payload;
}
