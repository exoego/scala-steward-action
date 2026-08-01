import assert from 'node:assert/strict'
import test from 'node:test'
import {Logger} from '../core/logger.ts'
import {HealthCheck, type ConnectivityProbe} from './healthcheck.ts'

test('`HealthCheck.check()` → does not fail if probe returns true', async () => {
  const probe: ConnectivityProbe = async () => true

  const healthCheck = HealthCheck.from(Logger.noOp, probe)

  await assert.doesNotReject(async () => healthCheck.check())
})

test('`HealthCheck.check()` → fails if probe returns false', async () => {
  const probe: ConnectivityProbe = async () => false

  const healthCheck = HealthCheck.from(Logger.noOp, probe)

  await assert.rejects(async () => healthCheck.check(), {
    name: 'Error',
    message: /Unable to connect to the configured Maven repositories\./v,
  })
})

test('`HealthCheck.check()` → error message mentions COURSIER_REPOSITORIES and COURSIER_CREDENTIALS', async () => {
  const probe: ConnectivityProbe = async () => false

  const healthCheck = HealthCheck.from(Logger.noOp, probe)

  await assert.rejects(async () => healthCheck.check(), {
    message: /COURSIER_REPOSITORIES.*COURSIER_CREDENTIALS/v,
  })
})
