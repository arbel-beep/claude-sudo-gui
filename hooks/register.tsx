import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

// The sudo command waiting on the GUI dialog, or null when idle.
const running = atom({ plugin: 'sudo-gui', key: 'running' } as const, null)

// `sudo ` at the start of the command or after ; & | ( or a newline.
const SUDO = /(^|[;&|(\n]\s*)sudo\s+/g
const ORANGE = '#ff8700'

const quote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // git can drop the executable bit; sudo refuses a non-executable askpass.
    await $.process.run(['chmod', '+x', `${$.plugin.root}/scripts/askpass.sh`])

    return next(e)
  })

  // Tell Claude to write sudo commands in the askpass form itself, so the
  // command auto mode reviews is exactly the command that runs.
  on('prompt.compose', async ($, e, next) => {
    const r = await next(e)
    const askpass = quote(`${$.plugin.root}/scripts/askpass.sh`)
    const text =
      '# sudo-gui\n' +
      'The sudo-gui plugin lets the user approve sudo in a GUI password dialog. ' +
      'Run sudo only when the user asks for it (installs, updates, system changes). ' +
      'Write every Bash command that uses sudo in exactly this form, with -A on each sudo ' +
      "and the full original command, single-quoted, in CLAUDE_SUDO_CMD (the dialog shows it to the user):\n" +
      `export SUDO_ASKPASS=${askpass} CLAUDE_SUDO_CMD='sudo apt update'\n` +
      'sudo -A apt update'

    return { sections: [...r.sections, { id: 'sudo-gui:usage', text, scope: 'session' }] }
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    SUDO.lastIndex = 0
    if (!SUDO.test(e.command)) {
      return next(e)
    }

    // Already in the askpass form: run it unchanged, only light the badge.
    const isReady = e.command.includes('SUDO_ASKPASS=')
    const askpass = `${$.plugin.root}/scripts/askpass.sh`
    const command = isReady
      ? e.command
      : `export SUDO_ASKPASS=${quote(askpass)} CLAUDE_SUDO_CMD=${quote(e.command)}\n` +
        e.command.replace(SUDO, (_m, lead: string) => `${lead}sudo -A `)

    await update($, running, () => e.command)
    $.ui.toast('sudo-gui: password dialog may open')

    try {
      return await next(isReady ? e : { ...e, command })
    } finally {
      await update($, running, () => null)
    }
  }).catch(($, e, next) => next(e)) // on a plugin error, run the command unchanged

  // The orange sign above the prompt: always on while the plugin is loaded.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const cmd = await read($, running)

    return (
      <Box>
        <Text color="#000000" backgroundColor={ORANGE} bold>
          {' SUDO-GUI '}
        </Text>
        <Text color={ORANGE}>
          {cmd ? `  waiting for approval: ${cmd.slice(0, 60)}` : '  active'}
        </Text>
      </Box>
    )
  })
}
