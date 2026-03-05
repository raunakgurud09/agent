import { Args, Command } from '@oclif/core'
import { getApiBaseUrl } from '../../config.js'
import { loginLocalUser } from '../../store.js'

export default class AuthLogin extends Command {
  static override description = 'Login and create local session'

  static override args = {
    username: Args.string({required: true}),
    password: Args.string({required: true}),
  }

  async run(): Promise<void> {
    const {args} = await this.parse(AuthLogin)
    loginLocalUser(args.username, args.password)
    this.log(`Logged in as ${args.username}`)
    this.log(`API: ${getApiBaseUrl()}`)
  }
}
