import { Command } from '@oclif/core'
import { listUsers } from '../../api.js'
import { printJson } from '../../helpers/output.js'
import { requireAuth } from '../../helpers/session.js'

export default class UsersList extends Command {
  static override description = 'List all users'

  async run(): Promise<void> {
    await this.parse(UsersList)
    requireAuth()
    const users = await listUsers()
    printJson(users)
  }
}
