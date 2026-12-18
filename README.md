# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Barrywxt/json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Barrywxt/json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Bounty: https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

`main.ts` (plain JavaScript, run by Node.js 22 as `node main.ts`) reads a JSON
array of objects from `/input/<id>.in` and writes a deterministic CSV table to
`/output/<id>.out`. With no `/input` file it falls back to stdin → stdout.

- Nested plain objects flatten into dotted column names (`a.b.c`); arrays stay
  as compact JSON strings; `null` and missing fields are empty cells; empty
  objects name no column.
- Columns are the union over all rows, sorted in JavaScript's default string
  order (UTF-16 code units); row order is preserved.
- Fields are quoted exactly when they contain a comma, double quote, LF or CR
  (inner quotes doubled); every line, header included, ends with one LF.

Speed approach: one `JSON.parse`, a single recursive flatten pass per row that
registers columns in a null-prototype name→id map and stores sparse
`[columnId, pre-quoted cell]` pairs; column ids are then sorted by name
(UTF-16 code-unit order) into a remap table, rows are assembled by integer
index into a preallocated array (only the used slots are reset between rows),
and output is written in ~64 KB pieces — no repeated stringification, no
hash lookups for absent columns.
