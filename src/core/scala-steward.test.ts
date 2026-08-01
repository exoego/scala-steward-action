import assert from 'node:assert/strict'
import test from 'node:test'
import {scalaVersion} from './scala-steward.ts'

test('`scalaVersion` → returns `2.13` for versions older than 0.33.0', () => {
  assert.equal(scalaVersion('0.30.2'), '2.13')
  assert.equal(scalaVersion('0.32.9'), '2.13')
  assert.equal(scalaVersion('0.32.0'), '2.13')
  assert.equal(scalaVersion('0.1.0'), '2.13')
})

test('`scalaVersion` → returns `3` for version 0.33.0', () => {
  assert.equal(scalaVersion('0.33.0'), '3')
})

test('`scalaVersion` → returns `3` for versions newer than 0.33.0', () => {
  assert.equal(scalaVersion('0.33.1'), '3')
  assert.equal(scalaVersion('0.34.0'), '3')
  assert.equal(scalaVersion('0.37.0'), '3')
})

test('`scalaVersion` → returns `3` for major versions greater than 0', () => {
  assert.equal(scalaVersion('1.0.0'), '3')
  assert.equal(scalaVersion('2.0.0'), '3')
})
