// Deduplicate repeated query results by physical row identity, never by business key.
// Distinct physical lease rows must remain visible so ownership checks fail closed.
export function uniquePhysicalRows(rows) {
  const seen = new Set();
  return rows.filter(row => {
    if (row.id === undefined || row.id === null || String(row.id) === '') return true;
    const key = String(row.id);
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
}

export function hardenBatch(workflow) {
  const w = structuredClone(workflow);
  const targets = [
    ['70 · Messenger Winner + Merge',
      "const rows=$input.all().map((item)=>item.json || {}).filter((row)=>row&&row.wa_id&&row.wamid);",
      "const rows=uniquePhysicalRows($input.all().map((item)=>item.json || {}).filter((row)=>row&&row.wa_id&&row.wamid));"],
    ['80 · Restore Messenger Lease Context',
      'const rows=$input.all().map(i=>i.json||{});',
      'const rows=uniquePhysicalRows($input.all().map(i=>i.json||{}));'],
    ['91c · Check Final Messenger Lease',
      'const rows=$input.all().map(i=>i.json||{});',
      'const rows=uniquePhysicalRows($input.all().map(i=>i.json||{}));'],
  ];
  for (const [name, before, after] of targets) {
    const node = w.nodes.find(n => n.name === name);
    if (!node?.parameters?.jsCode?.includes(before)) throw new Error(`Batch source drift: ${name}`);
    node.parameters.jsCode = `const uniquePhysicalRows = ${uniquePhysicalRows.toString()};\n` + node.parameters.jsCode.replace(before, after);
  }
  const replace = (name, before, after) => {
    const node = w.nodes.find(n => n.name === name);
    if (!node?.parameters?.jsCode?.includes(before)) throw new Error(`Buffer source drift: ${name}`);
    node.parameters.jsCode = node.parameters.jsCode.replace(before, after);
  };
  replace('77 · Decide Messenger Lease', "$('73 · Restore Winner After Merge').all()", "$('70 · Messenger Winner + Merge').all()");
  replace('71 · Expand Buffer Merge Rows', "$('70 · Messenger Winner + Merge').all()", "$('80b · Messenger Lease Confirmed?').all(0)");
  replace('73 · Restore Winner After Merge', "$('70 · Messenger Winner + Merge').all()", "$('80b · Messenger Lease Confirmed?').all(0)");
  const link = node => ({ node, type: 'main', index: 0 });
  const expected = [
    ['70 · Messenger Winner + Merge', '71 · Expand Buffer Merge Rows'],
    ['73 · Restore Winner After Merge', '76 · Read Messenger Lease'],
    ['80b · Messenger Lease Confirmed?', '74 · Deterministic Sheet Match'],
  ];
  for (const [from, to] of expected) {
    const branch = w.connections[from]?.main?.[0];
    if (branch?.length !== 1 || branch[0].node !== to) throw new Error(`Buffer routing drift: ${from}`);
  }
  w.connections['70 · Messenger Winner + Merge'].main[0] = [link('76 · Read Messenger Lease')];
  w.connections['80b · Messenger Lease Confirmed?'].main[0] = [link('71 · Expand Buffer Merge Rows')];
  w.connections['73 · Restore Winner After Merge'].main[0] = [link('74 · Deterministic Sheet Match')];
  return w;
}
