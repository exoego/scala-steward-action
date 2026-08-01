// The Node test runner only instruments files that the tests actually load, so a
// module with no tests of its own would silently vanish from the coverage report
// rather than showing up as uncovered. c8 used to pull it in via its `all` option.
//
// Loading those modules here keeps them in the report at their real coverage, so
// the overall percentage still reflects the whole action. It also catches a module
// that fails to even import. Drop a module from here once it has tests of its own.

import assert from 'node:assert/strict'
import test from 'node:test'
import * as coursier from './coursier.ts'
import * as mill from './mill.ts'

test('`coursier` module loads', () => {
  assert.equal(typeof coursier.install, 'function')
})

test('`mill` module loads', () => {
  assert.equal(typeof mill.install, 'function')
})
