#!/usr/bin/env node
import { execute } from '@oclif/core'

if (process.argv[2] === '--') process.argv.splice(2, 1)

await execute({development: true, dir: import.meta.url})
