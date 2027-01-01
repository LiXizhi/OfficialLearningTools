// Local drafts are data only. Never load an executable module from a query parameter.
export async function draft(id, book) {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw Error('无效草稿编号');
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('language-books', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('lessons');
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction('lessons', book ? 'readwrite' : 'readonly'),
        store = tx.objectStore('lessons');
      const op = book ? store.put(book, id) : store.get(id);
      tx.oncomplete = () => {
        db.close();
        resolve(op.result);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
