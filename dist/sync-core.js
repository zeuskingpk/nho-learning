// Snapshot comparison intentionally includes deletions, exercise files and all review fields.
export function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}';
  return JSON.stringify(value);
}
export const same = (a, b) => canonical(a) === canonical(b);
export function syncPlan(local, remote, meta, owner) {
  if (!meta || meta.owner !== owner) return 'choose';
  if (remote && same(local, remote.payload)) return 'equal';
  if (!remote) return 'conflict'; // A missing server row must never reset the local baseline.
  const dirty = !same(local, meta.base);
  if (remote.revision === meta.revision) return dirty ? 'push' : 'equal';
  return dirty ? 'conflict' : 'pull';
}
export function validConfig(c) {
  if (!c || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url)) return false;
  // Accept only a browser publishable key, never a service-role or secret key.
  return /^sb_publishable_[A-Za-z0-9_-]+$/.test(c.publishableKey || '');
}

// Resolve from the module so project subpaths survive the email login round trip.
export const authRedirectUrl = moduleUrl => new URL("./", moduleUrl).href;
