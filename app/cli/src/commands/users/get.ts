import { Args, Command } from '@oclif/core'
import { getUser } from '../../api.js'
import { printJson } from '../../helpers/output.js'
import { parsePositiveInt } from '../../helpers/parse.js'
import { requireAuth } from '../../helpers/session.js'

export default class UsersGet extends Command {
  static override description = 'Get one user by ID'

  static override args = {
    id: Args.string({required: true}),
  }

  async run(): Promise<void> {
    requireAuth()
    const {args} = await this.parse(UsersGet)
    const id = parsePositiveInt(args.id, 'id')
    const user = await getUser(id)
    printJson(user)
  }
}
