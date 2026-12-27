const { execFileSync } = require('node:child_process')
const inspect = require('./core')
try {
  const paths = execFileSync('git', ['ls-files', '--full-name', '-z', ':/'], {
    encoding: 'utf8',
    maxBuffer: 128 * 1024 * 1024,
  })
    .split('\0')
    .filter(Boolean)
  const report = inspect(paths, process.argv[2])
  console.log(JSON.stringify({ files: paths.length, issues: report }, null, 2))
  process.exitCode = report.length ? 1 : 0
} catch {
  console.error('Run this command inside a Git working tree with Git installed.')
  process.exitCode = 2
}
