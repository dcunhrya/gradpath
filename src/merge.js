// Compare each field to the last common snapshot. Undefined is a deletion.
export function reconcile(base, local, remote) {
  const data = {};
  const conflicts = [];
  for (const id of new Set([
    ...Object.keys(base),
    ...Object.keys(local),
    ...Object.keys(remote),
  ])) {
    const before = base[id] ?? {},
      here = local[id] ?? {},
      there = remote[id] ?? {};
    const row = {};
    for (const key of new Set([
      ...Object.keys(before),
      ...Object.keys(here),
      ...Object.keys(there),
    ])) {
      const a = here[key],
        b = there[key];
      const localEdit = a !== before[key];
      if (localEdit && b !== before[key] && a !== b) {
        conflicts.push({ id, key, local: a, remote: b });
      }
      const value = localEdit ? a : b;
      if (value !== undefined) row[key] = value;
    }
    if (Object.keys(row).length) data[id] = row;
  }
  return { data, conflicts };
}
