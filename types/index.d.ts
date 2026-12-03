export type Running = string | null

declare module 'claude-code' {
  interface PluginState {
    'sudo-gui': { running: Running }
  }
}
