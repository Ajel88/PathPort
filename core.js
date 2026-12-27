function inspect(paths, root = 'C:\\work\\repo') {
  const issues = [],
    seen = new Map(),
    reported = new Set()
  function add(reason, path) {
    const key = reason + '\n' + path
    if (!reported.has(key)) issues.push({ reason, path })
    reported.add(key)
  }
  for (const path of paths) {
    if (!path) continue
    const parts = path.split('/')
    let prefix = ''
    parts.forEach((name, i) => {
      prefix += (i ? '/' : '') + name
      const directory = i < parts.length - 1
      const key = prefix.toUpperCase()
      const old = seen.get(key)
      if (old && (old.prefix !== prefix || old.directory !== directory))
        add(
          old.directory !== directory ? 'File and directory conflict' : 'Case collision',
          old.prefix + ' ↔ ' + prefix,
        )
      if (!old) seen.set(key, { prefix, directory })
      if (/[<>:"\\|?*\x00-\x1f]/.test(name)) add('Unsupported character', prefix)
      if (/[. ]$/.test(name)) add('Ends in a dot or space', prefix)
      if (/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]|conin\$|conout\$) *(?:\.|$)/i.test(name))
        add('Reserved device name', prefix)
      if (name.length > 255) add('Component over 255 characters', prefix)
    })
    if (root.replace(/[\\/]+$/, '').length + 1 + path.length >= 260)
      add('Legacy Windows path limit', path)
  }
  return issues
}
if (typeof module !== 'undefined') module.exports = inspect
