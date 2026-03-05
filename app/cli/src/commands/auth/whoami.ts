import { Command } from '@oclif/core'
import { printJson } from '../../helpers/output.js'
import { getSession } from '../../store.js'

export default class AuthWhoami extends Command {
  static override description = 'Show current local session'

  async run(): Promise<void> {
    await this.parse(AuthWhoami)
    const session = getSession()
    if (!session) {
      this.log('Not logged in')
      return
    }

    printJson(session)
  }
}
