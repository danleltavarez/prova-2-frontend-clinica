import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bootstrap from './bootstrap/app.js'
import loadCommands from './utils/loadCommands.js'

/** Entrypoint de terminal: os Commands ficam em app/Commands (migrate, seed, reindex) */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const program = new Command().name('command').description('CLI da clínica')

await loadCommands(path.join(__dirname, 'app', 'Commands'), program)

await program.parseAsync(process.argv)
