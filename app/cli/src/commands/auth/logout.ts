import { Command } from '@oclif/core'
import { logoutLocalUser } from '../../store.js'

export default class AuthLogout extends Command {
  static override description = 'Clear local session'

  async run(): Promise<void> {
    await this.parse(AuthLogout)
    logoutLocalUser()
    this.log('Logged out')
  }
}
