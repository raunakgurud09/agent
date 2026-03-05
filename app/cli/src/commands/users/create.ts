import { Command, Flags } from '@oclif/core'
import { createUser } from '../../api.js'
import { printJson } from '../../helpers/output.js'
import { parsePositiveInt } from '../../helpers/parse.js'
import { requireAuth } from '../../helpers/session.js'

export default class UsersCreate extends Command {
  static override description = 'Create a user'

  static override flags = {
    'first-name': Flags.string({required: true}),
    'last-name': Flags.string({required: false}),
    age: Flags.string({required: true}),
    email: Flags.string({required: true}),
  }

  async run(): Promise<void> {
    requireAuth()
    const {flags} = await this.parse(UsersCreate)

    const age = parsePositiveInt(flags.age, 'age')
    const user = await createUser({
      first_name: flags['first-name'],
      last_name: flags['last-name'],
      age,
      email: flags.email,
    })

    printJson(user)
  }
}
