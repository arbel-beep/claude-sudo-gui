#!/usr/bin/env bash
# SUDO_ASKPASS helper: sudo runs this and reads the password from stdout.
# The password goes only to sudo's pipe; it is never written anywhere.
title="Claude Code – sudo approval"
msg="Claude wants to run as root:

${CLAUDE_SUDO_CMD:-unknown command}

Enter your password to approve, or Cancel to deny."

if command -v zenity >/dev/null 2>&1; then
  exec zenity --entry --hide-text --title="$title" --text="$msg" --width=480
elif command -v kdialog >/dev/null 2>&1; then
  exec kdialog --title "$title" --password "$msg"
else
  echo "sudo-gui: install zenity or kdialog" >&2
  exit 1
fi
