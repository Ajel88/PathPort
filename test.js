const check = require('./core'),
  assert = require('node:assert/strict')
assert.equal(check(['foo/bar', 'foo/baz']).length, 0)
assert.equal(check(['Foo/A', 'foo/B', 'foo/C']).length, 1)
assert.equal(check(['a', 'A/b'])[0].reason, 'File and directory conflict')
assert.equal(check(['com1.png', 'NUL', 'LPT²', 'aux.log', 'auxiliary']).length, 4)
assert.equal(check(['data/why?.md', 'a.', 'b ']).length, 3)
assert.equal(check(['x'.repeat(255)], 'C:\\a').length, 1)
assert.equal(check(['x'.repeat(254)], 'C:\\a').length, 0)
