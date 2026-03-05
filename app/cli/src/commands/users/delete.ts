import { Args, Command } from '@oclif/core'
import { deleteUser } from '../../api.js'
import { parsePositiveInt } from '../../helpers/parse.js'
import { requireAuth } from '../../helpers/session.js'

export default class UsersDelete extends Command {
  static override description = 'Delete a user by ID'

  static override args = {
    id: Args.string({required: true}),
  }

  async run(): Promise<void> {
    requireAuth()
    const {args} = await this.parse(UsersDelete)
    const id = parsePositiveInt(args.id, 'id')
    await deleteUser(id)
    this.log(`Deleted user ${id}`)
  }
}
