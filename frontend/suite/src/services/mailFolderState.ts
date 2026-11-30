let writes: Promise<void> = Promise.resolve();

export async function loadMailFolderState(): Promise<string[]> {
  await writes;
  const response = await fetch('/api/v1/me/mail-folder-state', { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error('Kunne ikke hente mappetilstanden.');
  const result = await response.json();
  if (!Array.isArray(result.data) || !result.data.every((path: unknown) => typeof path === 'string')) {
    throw new Error('Ugyldigt svar fra serveren.');
  }
  return result.data;
}

export function saveMailFolderState(path: string, collapsed: boolean): Promise<void> {
  const write = writes.then(async () => {
    const response = await fetch('/api/v1/me/mail-folder-state', {
      method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, collapsed })
    });
    if (!response.ok) throw new Error('Kunne ikke gemme mappetilstanden.');
  });
  writes = write.catch(() => {});
  return write;
}
