import assert, {fail} from 'node:assert/strict'
import test from 'node:test'
import {Logger} from '../core/logger.ts'
import {GitHub, type GitHubClient} from './github.ts'

test('`GitHub.getAuthUser()` → returns every auth user component', async () => {
  const client: GitHubClient = {
    rest: {
      users: {
        getByUsername: async () => fail('This should not be called'),
        getAuthenticated: async () => ({data: {login: 'alejandrohdezma', email: 'alex@example.com', name: 'Alex'}}),
      },
    },
  }

  const input = GitHub.from(Logger.noOp, client)

  const user = await input.getAuthUser()

  assert.equal(user.login().value, 'alejandrohdezma')
  assert.equal(user.email().value, 'alex@example.com')
  assert.equal(user.name().value, 'Alex')
})

test('`GitHub.getAuthUser()` → throws error on any empty component', async () => {
  const client: GitHubClient = {
    rest: {
      users: {
        getByUsername: async () => fail('This should not be called'),
        getAuthenticated: async () => ({data: {login: '', email: '', name: ''}}),
      },
    },
  }

  const input = GitHub.from(Logger.noOp, client)

  const user = await input.getAuthUser()

  {
    const expected = 'Unable to retrieve user information from GitHub'
    assert.throws(() => user.login().value, {name: 'Error', message: expected})
  }

  {
    const expected = 'Unable to find author\'s email. Either ensure that the token\'s GitHub Account '
      + 'has the email privacy feature disabled for at least one email or use the `author-email` input to provide one.'
    assert.throws(() => user.email().value, {name: 'Error', message: expected})
  }

  {
    const expected = 'Unable to find author\'s name. Either ensure that the token\'s GitHub Account '
      + 'has a valid name set in its profile or use the `author-name` input to provide one.'
    assert.throws(() => user.name().value, {name: 'Error', message: expected})
  }
})

test('`GitHub.getAuthUser()` → throws error on any null component', async () => {
  const client: GitHubClient = {
    rest: {
      users: {
        getByUsername: async () => fail('This should not be called'),
        getAuthenticated: async () => ({data: {login: 'alex', email: null, name: null}}),
      },
    },
  }

  const input = GitHub.from(Logger.noOp, client)

  const user = await input.getAuthUser()

  {
    const expected = 'Unable to find author\'s email. Either ensure that the token\'s GitHub Account '
      + 'has the email privacy feature disabled for at least one email or use the `author-email` input to provide one.'
    assert.throws(() => user.email().value, {name: 'Error', message: expected})
  }

  {
    const expected = 'Unable to find author\'s name. Either ensure that the token\'s GitHub Account '
      + 'has a valid name set in its profile or use the `author-name` input to provide one.'
    assert.throws(() => user.name().value, {name: 'Error', message: expected})
  }
})

test('`GitHub.getAppUser()` → returns every auth user component', async () => {
  const client: GitHubClient = {
    rest: {
      users: {
        getByUsername: async () => ({data: {login: 'my-app[bot]', id: 123}}),
        getAuthenticated: async () => fail('This should not be called'),
      },
    },
  }

  const input = GitHub.from(Logger.noOp, client)

  const user = await input.getAppUser('the-slug')

  assert.equal(user.login().value, 'my-app[bot]')
  assert.equal(user.email().value, '123+my-app[bot]@users.noreply.github.com')
  assert.equal(user.name().value, 'my-app[bot]')
})

test('`GitHub.getAppUser()` → returns default user if slug is empty', async () => {
  const client: GitHubClient = {
    rest: {
      users: {
        getByUsername: async () => ({data: {login: 'my-app[bot]', id: 123}}),
        getAuthenticated: async () => fail('This should not be called'),
      },
    },
  }

  const input = GitHub.from(Logger.noOp, client)

  const user = await input.getAppUser(undefined)

  assert.equal(user.login().value, 'github-actions[bot]')
  assert.equal(user.email().value, '41898282+github-actions[bot]@users.noreply.github.com')
  assert.equal(user.name().value, 'github-actions[bot]')
})

test('`GitHub.getAppUser()` → returns default user if failed to obtain bot user', async () => {
  const client: GitHubClient = {
    rest: {
      users: {
        getByUsername: async () => fail('BOOM!'),
        getAuthenticated: async () => fail('This should not be called'),
      },
    },
  }

  const input = GitHub.from(Logger.noOp, client)

  const user = await input.getAppUser(undefined)

  assert.equal(user.login().value, 'github-actions[bot]')
  assert.equal(user.email().value, '41898282+github-actions[bot]@users.noreply.github.com')
  assert.equal(user.name().value, 'github-actions[bot]')
})
