let currentRole = 'cio';
export const setApiRole = (r) => { currentRole = r; };

export async function api(path, body) {
  const res = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'x-role': currentRole },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Lỗi máy chủ');
  return data;
}
