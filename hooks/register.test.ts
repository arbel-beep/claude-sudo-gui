import { expect, test } from 'claude-code/testing'

const run = async ($: any, on: any, command: string) => {
  let seen = ''
  on('tool.call', { tool: 'Bash' }, (_: any, e: any) => {
    seen = e.command
    return { result: { stdout: '', stderr: '' } }
  })
  await $.tool.call({ tool: 'Bash', command })
  return seen
}

test('sudo becomes sudo -A with the askpass helper', async ($, on) => {
  const seen = await run($, on, 'sudo apt update && sudo apt upgrade -y')
  expect(seen).toContain('SUDO_ASKPASS=')
  expect(seen).toContain("CLAUDE_SUDO_CMD='sudo apt update && sudo apt upgrade -y'")
  expect(seen.split('\n')[1]).toBe('sudo -A apt update && sudo -A apt upgrade -y')
})

test('plain commands pass unchanged', async ($, on) => {
  expect(await run($, on, 'ls -la')).toBe('ls -la')
})

test('words containing sudo are not rewritten', async ($, on) => {
  expect(await run($, on, 'echo pseudo thing')).toBe('echo pseudo thing')
})

test('a command already in askpass form runs unchanged', async ($, on) => {
  const cmd = "export SUDO_ASKPASS='/x/askpass.sh' CLAUDE_SUDO_CMD='sudo apt update'\nsudo -A apt update"
  expect(await run($, on, cmd)).toBe(cmd)
})
