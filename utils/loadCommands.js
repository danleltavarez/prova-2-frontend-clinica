import importFolder from './importFolder.js'

/** Varre app/Commands e registra cada Command no commander */
export default async function loadCommands(folder, program) {
    for (const { unit } of await importFolder(folder)) {
        const command = program.command(unit.name).description(unit.description)

        for (const option of unit.options) {
            command.option(...option)
        }

        command.action(async (options) => {
            try {
                await unit.handle(options)
                process.exit(0)
            } catch (error) {
                console.error(error)
                process.exit(1)
            }
        })
    }
}
