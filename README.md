# sudo-gui

A Claude Code plugin for Linux that lets Claude run `sudo` commands (installs, updates) with **your approval in a GUI password dialog** instead of failing with `sudo: a terminal is required to read the password`.

## How it works

1. Claude runs a Bash command containing `sudo`.
2. The plugin tells Claude to write sudo commands as `sudo -A` with `SUDO_ASKPASS` pointing at a small zenity/kdialog script. If Claude forgets, the plugin rewrites the command itself. (Writing it in that form up front means Claude Code's auto mode checks the exact command that runs.)
3. A dialog pops up showing the **exact command** Claude wants to run as root.
4. Type your password to approve, or Cancel to deny.

An orange **SUDO-GUI** sign above the prompt shows the plugin is active, and it shows the command while a dialog is waiting.

The password is passed only through sudo's pipe. It is never stored, logged or shown to Claude.

## Requirements

- Linux with a desktop session (X11 or Wayland)
- `zenity` (GNOME and most desktops) or `kdialog` (KDE)

```bash
sudo apt install zenity
```

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install sudo-gui --marketplace arbel-beep/claude-sudo-gui
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```bash
claude plugin install sudo-gui --marketplace arbel-beep/claude-sudo-gui
```

## Notes

- sudo caches your credentials for about 15 minutes, so sudo commands in that window may not show a dialog.
- Over SSH or with no display, the dialog can't open and sudo fails cleanly.
- Only `sudo` written directly in the command is caught (not inside `bash -c "..."`).

## License

MIT
