const el = (id) => document.getElementById(id),
  input = el('paths')
const tips = {
  'Case collision': 'Give one entry a distinct name. Check any imports that use the old spelling.',
  'File and directory conflict': 'Rename the file or its conflicting directory.',
  'Reserved device name': 'Prefix the filename with an underscore, even when it has an extension.',
  'Ends in a dot or space': 'Remove the final dots and spaces.',
  'Unsupported character': 'Replace punctuation such as ? or : with a hyphen.',
  'Legacy Windows path limit': 'Try a shorter checkout directory or reduce nesting.',
  'Component over 255 characters': 'Shorten this individual file or directory name.',
}

let previousList = null
function rememberList() {
  if (input.value.length <= 5242880) previousList = input.value
  else previousList = null
}
el('undo').onclick = () => {
  if (previousList === null) return
  input.value = previousList
  previousList = null
  render()
}
input.onbeforeinput = rememberList
function render() {
  el('undo').disabled = previousList === null

  const rows = input.value.split(/\r?\n/),
    paths = rows.filter(Boolean)
  const issues = inspect(paths, el('folder').value)
  el('numbers').textContent = rows.map((_, i) => i + 1).join('\n')
  input.onscroll()
  el('summary').textContent = paths.length + ' paths · ' + issues.length + ' findings'
  const filter = el('filter'),
    previous = filter.value
  filter.replaceChildren(new Option('All checks', ''))
  for (const reason of new Set(issues.map((i) => i.reason)))
    filter.append(new Option(reason, reason))
  filter.value = issues.some((i) => i.reason === previous) ? previous : ''
  const stats = el('stats')
  const old = Array.from(stats.querySelectorAll('b'), (b) => b.textContent)
  stats.replaceChildren()
  const legacy = issues.filter((i) => i.reason === 'Legacy Windows path limit').length
  for (const [n, label] of [
    [issues.length - legacy, 'Name issues'],
    [legacy, 'Long paths'],
    [paths.reduce((m, p) => Math.max(m, p.length), 0), 'Max relative length'],
  ]) {
    const box = document.createElement('div')
    box.className =
      old.length && old[stats.children.length] !== String(n) ? 'count changed' : 'count'
    const num = document.createElement('b')
    num.textContent = n
    box.append(num, label)
    stats.append(box)
  }
  const result = el('result')
  result.replaceChildren()
  const show = issues.filter((i) => !filter.value || i.reason === filter.value)
  for (const { reason, path } of show.slice(0, 150)) {
    const item = document.createElement('article')
    const action = document.createElement('button')
    action.textContent = 'Locate ↗'
    action.onclick = () => {
      const target = path.split(' ↔ ').at(-1)
      const index = rows.findIndex((p) => p === target || p.startsWith(target + '/'))
      if (index < 0) return
      const start = rows.slice(0, index).reduce((n, r) => n + r.length + 1, 0)
      input.focus()
      input.setSelectionRange(start, start + target.length)
      input.scrollTop = Math.max(0, index * parseFloat(getComputedStyle(input).lineHeight) - 60)
    }
    const title = document.createElement('b'),
      code = document.createElement('code'),
      tip = document.createElement('small')
    title.textContent = reason
    code.textContent = path
    tip.textContent = tips[reason]
    item.append(action, title, code, tip)
    result.append(item)
  }
  if (!issues.length)
    result.textContent = paths.length ? 'No common conflicts found. ' : 'Paste paths to start. '
  if (show.length > 150) result.append('First 150 findings shown. JSON includes all checks.')
  el('save').onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ files: paths.length, issues }, null, 2)], {
        type: 'application/json',
      }),
    )
    a.download = 'pathport.json'
    a.click()
    el('save').textContent = '✓ JSON ready'
    el('save').classList.add('ready')
    setTimeout(() => {
      el('save').textContent = 'JSON ↓'
      el('save').classList.remove('ready')
    }, 1600)
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
}
input.onscroll = () => (el('numbers').scrollTop = input.scrollTop)
el('filter').onchange = input.oninput = el('folder').oninput = render
el('clear').onclick = () => {
  rememberList()
  input.value = ''
  render()
  input.focus()
}
el('cmd').onclick = async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('code').textContent)
    el('cmd').textContent = 'Copied'
  } catch {
    el('cmd').textContent = 'Select command to copy'
  }
}
el('upload').onclick = () => el('file').click()
el('file').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  if (file.size > 5 * 1024 ** 2) return alert('Use the CLI for lists over 5 MiB.')
  const text = await file.text()
  rememberList()
  input.value = text
  render()
}
el('sample').onclick = () => {
  if (input.value) rememberList()
  input.value =
    'README.md\nsrc/Card.tsx\nsrc/card.tsx\ndocs/aux.txt\nassets/logo.svg\nnotes/why?.md'
  el('filter').value = ''
  render()
}
el('sample').click()
