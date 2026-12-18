import { readFileSync, readdirSync, openSync, writeSync, closeSync, mkdirSync } from 'node:fs';

const NEEDS_QUOTE = /[",\n\r]/;

function quote(s) {
  return NEEDS_QUOTE.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Flatten one row object into `pairs` as [columnId, csvCell, columnId, csvCell, ...],
// registering every new column name in `seen` (name -> id) / `names` (id -> name).
// `prefix` is '' at the top level and 'a.b.' when nested, so a name is prefix + key.
function flatten(obj, prefix, pairs, seen, names) {
  for (const key in obj) {
    const v = obj[key];
    const name = prefix + key;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flatten(v, name + '.', pairs, seen, names);
    } else {
      let id = seen[name];
      if (id === undefined) {
        id = names.length;
        seen[name] = id;
        names.push(name);
      }
      let cell;
      if (v === null) cell = '';
      else if (typeof v === 'string') cell = quote(v);
      else if (typeof v === 'object') cell = quote(JSON.stringify(v));
      else cell = String(v);
      pairs.push(id, cell);
    }
  }
}

function convert(text, write) {
  const rows = JSON.parse(text);
  const seen = Object.create(null);
  const names = [];
  const allPairs = new Array(rows.length);
  for (let i = 0; i < rows.length; i++) {
    const pairs = [];
    flatten(rows[i], '', pairs, seen, names);
    allPairs[i] = pairs;
  }
  // Sort column ids by name; '<' on strings is UTF-16 code-unit order,
  // exactly JavaScript's default sort order, and names are unique.
  const order = names.map((_, i) => i).sort((a, b) => (names[a] < names[b] ? -1 : 1));
  const remap = new Array(names.length);
  const header = new Array(names.length);
  for (let i = 0; i < order.length; i++) {
    remap[order[i]] = i;
    header[i] = quote(names[order[i]]);
  }
  let buf = header.join(',') + '\n';
  const cells = new Array(names.length);
  for (let i = 0; i < allPairs.length; i++) {
    const pairs = allPairs[i];
    for (let j = 0; j < pairs.length; j += 2) {
      const ix = remap[pairs[j]];
      pairs[j] = ix;
      cells[ix] = pairs[j + 1];
    }
    buf += cells.join(',') + '\n';
    for (let j = 0; j < pairs.length; j += 2) cells[pairs[j]] = undefined;
    if (buf.length >= 65536) {
      write(buf);
      buf = '';
    }
  }
  if (buf !== '') write(buf);
}

let inputFile = null;
try {
  const entries = readdirSync('/input');
  for (const e of entries) {
    if (e.endsWith('.in')) { inputFile = e; break; }
  }
  if (inputFile === null && entries.length > 0) inputFile = entries[0];
} catch {
  inputFile = null;
}

if (inputFile !== null) {
  const text = readFileSync('/input/' + inputFile, 'utf8');
  const id = inputFile.endsWith('.in') ? inputFile.slice(0, -3) : inputFile;
  let fd;
  try {
    fd = openSync('/output/' + id + '.out', 'w');
  } catch {
    mkdirSync('/output', { recursive: true });
    fd = openSync('/output/' + id + '.out', 'w');
  }
  convert(text, (s) => writeSync(fd, s));
  closeSync(fd);
} else {
  const text = readFileSync(0, 'utf8');
  convert(text, (s) => process.stdout.write(s));
}
