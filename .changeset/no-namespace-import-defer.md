---
"eslint-plugin-import-x": patch
---

fix(no-namespace): don't rewrite `import defer * as ns` to `import defer { a }`, which is a syntax error
