import importFolder from './importFolder.js'

/** Varre app/Tools e devolve a lista de Tools */
export default async function loadTools(folder) {
    const tools = {}
    for (const { unit, file } of await importFolder(folder)) {
        if (tools[unit.name]) {
            throw new Error(`Tool duplicada: ${unit.name} (${file})`)
        }
        tools[unit.name] = unit
    }
    return Object.values(tools)
}
