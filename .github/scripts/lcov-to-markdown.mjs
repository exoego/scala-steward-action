// Renders an lcov coverage file as the markdown summary posted to pull requests.
//
// The Node test runner emits lcov, which no maintained action turns into markdown
// without dragging a whole extra toolchain into this repo's CI. lcov already carries
// per-file totals, so the sum is a handful of lines and needs no dependency.
//
// Usage: node .github/scripts/lcov-to-markdown.mjs [lcov file] [markdown file]

import {readFileSync, writeFileSync} from 'node:fs'
import process from 'node:process'

const [lcovPath = 'lcov.info', outputPath = 'code-coverage-results.md'] = process.argv.slice(2)

// Colour thresholds, matching what `irongut/CodeCoverageSummary` was configured with.
const acceptable = 60
const good = 80

/**
 * Reads the per-file line and branch totals out of an lcov report.
 *
 * @param {string} lcov - the contents of an lcov file
 * @returns {Array<{name: string; linesFound: number; linesHit: number; branchesFound: number; branchesHit: number}>}
 */
function parse(lcov) {
  const files = []
  let current

  for (const line of lcov.split('\n')) {
    const separator = line.indexOf(':')
    const key = separator === -1 ? line.trim() : line.slice(0, separator)
    const value = separator === -1 ? '' : line.slice(separator + 1).trim()

    switch (key) {
      case 'SF': {
        current = {
          name: value, linesFound: 0, linesHit: 0, branchesFound: 0, branchesHit: 0,
        }
        break
      }

      case 'LF': {
        current.linesFound = Number(value)
        break
      }

      case 'LH': {
        current.linesHit = Number(value)
        break
      }

      case 'BRF': {
        current.branchesFound = Number(value)
        break
      }

      case 'BRH': {
        current.branchesHit = Number(value)
        break
      }

      case 'end_of_record': {
        files.push(current)
        break
      }

      default: {
        break
      }
    }
  }

  return files
}

/**
 * Formats a hit/found pair as a percentage. A file with nothing to cover reads as `-`
 * rather than a misleading 100%.
 *
 * @param {number} hit
 * @param {number} found
 * @returns {string}
 */
function percentage(hit, found) {
  return found === 0 ? '-' : `${((hit / found) * 100).toFixed(1)}%`
}

const files = parse(readFileSync(lcovPath, 'utf8'))

if (files.length === 0) {
  throw new Error(`No coverage records found in ${lcovPath}`)
}

const total = key => files.reduce((sum, file) => sum + file[key], 0)

const linesFound = total('linesFound')
const linesHit = total('linesHit')
const lineRate = (linesHit / linesFound) * 100

const colour = lineRate >= good ? 'brightgreen' : (lineRate >= acceptable ? 'yellow' : 'red')
const badge = `![Code Coverage](https://img.shields.io/badge/Code%20Coverage-${lineRate.toFixed(0)}%25-${colour}?style=flat)`

const rows = files
  .map(file => `| ${file.name} | ${percentage(file.linesHit, file.linesFound)} `
    + `| ${percentage(file.branchesHit, file.branchesFound)} |`)
  .join('\n')

writeFileSync(outputPath, `${badge}

| File | Lines | Branches |
| :--- | ---: | ---: |
${rows}
| **Summary** | **${percentage(linesHit, linesFound)}** (${linesHit}/${linesFound}) `
+ `| **${percentage(total('branchesHit'), total('branchesFound'))}** `
+ `(${total('branchesHit')}/${total('branchesFound')}) |

_Minimum allowed line rate is ${acceptable}%_
`)

console.log(`Wrote ${outputPath} (${lineRate.toFixed(1)}% lines across ${files.length} files)`)
