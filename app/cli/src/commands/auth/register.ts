import { Args, Command } from '@oclif/core'
import { registerLocalUser } from '../../store.js'

export default class AuthRegister extends Command {
  static override description = 'Register a local CLI user'

  static override args = {
    username: Args.string({required: true}),
    password: Args.string({required: true}),
  }

  async run(): Promise<void> {
    const {args} = await this.parse(AuthRegister)
    registerLocalUser(args.username, args.password)
    this.log(`Registered local user: ${args.username}`)
  }
}
