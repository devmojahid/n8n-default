// Offline runner for n8n Code-node source (runOnceForAllItems mode).
// refs: { 'Node Name': [{json}] } — a node absent from refs behaves as "not executed".
export function runCode(src, { input = [], refs = {}, runIndex = 0 } = {}) {
  const $ = (n) => ({
    get isExecuted() { return n in refs; },
    all() { if (!(n in refs)) throw new Error(`Node '${n}' hasn't been executed`); return refs[n]; },
    first() { return this.all()[0]; },
  });
  const fn = new Function('$input', '$', '$runIndex', '$execution', '$workflow', `return (()=>{${src}})()`);
  return fn({ all: () => input, first: () => input[0] }, $, runIndex, { id: 'test' }, { name: 'test' });
}

// "Run Once for Each Item" mode: $json is the current item; $('X').item is X's item paired by index.
export function runEach(src, { items = [], refs = {} } = {}) {
  return items.map((item, i) => {
    const $ = (n) => ({
      get isExecuted() { return n in refs; },
      get item() { if (!(n in refs)) throw new Error(`Node '${n}' hasn't been executed`); return refs[n][i]; },
      all() { return refs[n]; }, first() { return refs[n][0]; },
    });
    const fn = new Function('$json', '$', '$input', '$execution', `return (()=>{${src}})()`);
    return fn(item.json, $, { item }, { id: 'test' });
  });
}
