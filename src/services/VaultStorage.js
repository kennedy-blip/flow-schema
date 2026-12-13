const DB_NAME = 'flow-schema-vault';
const STORE_NAMES = ['schemas', 'tables', 'queries', 'migration_scripts', 'audit_reports'];

export class VaultStorage {
  constructor() { this.db = null; this.ready = this.open(); }
  async open() {
    if (!('indexedDB' in globalThis)) return null;
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORE_NAMES) if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' });
      };
      request.onsuccess = () => { this.db = request.result; resolve(this.db); };
      request.onerror = () => reject(request.error);
    });
  }
  async put(store, record) {
    await this.ready;
    if (!this.db || !STORE_NAMES.includes(store)) throw new Error('Offline vault is unavailable.');
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(store, 'readwrite');
      tx.objectStore(store).put({ ...record, updatedAt: Date.now() });
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }
  async all(store) {
    await this.ready;
    if (!this.db || !STORE_NAMES.includes(store)) return [];
    return new Promise((resolve, reject) => {
      const request = this.db.transaction(store, 'readonly').objectStore(store).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }
  async recordAudit(report) { return this.put('audit_reports', { ...report, id: report.id || String(Date.now()) }); }
}
export const vault = new VaultStorage();