import { Args, Command, Flags } from '@oclif/core'
import { updateUser } from '../../api.js'
import { printJson } from '../../helpers/output.js'
import { parsePositiveInt } from '../../helpers/parse.js'
import { requireAuth } from '../../helpers/session.js'

export default class UsersUpdate extends Command {
  static override description = 'Update a user by ID'

  static override args = {
    id: Args.string({required: true}),
  }

  static override flags = {
    'first-name': Flags.string({required: false}),
    'last-name': Flags.string({required: false}),
    age: Flags.string({required: false}),
    email: Flags.string({required: false}),
  }

  async run(): Promise<void> {
    requireAuth()
    const {args, flags} = await this.parse(UsersUpdate)
    const id = parsePositiveInt(args.id, 'id')

    const payload: {first_name?: string; last_name?: string; age?: number; email?: string} = {}

    if (flags['first-name']) payload.first_name = flags['first-name']
    if (flags['last-name']) payload.last_name = flags['last-name']
    if (flags.email) payload.email = flags.email
    if (flags.age) payload.age = parsePositiveInt(flags.age, 'age')

    if (Object.keys(payload).length === 0) {
      throw new Error('Provide at least one update flag')
    }

    const user = await updateUser(id, payload)
    printJson(user)
  }
}
