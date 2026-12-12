import importFolder from './importFolder.js'

/** Varre app/Events (com as subpastas por domínio) e devolve o mapa: nome do Event -> Event */
export default async function loadEvents(folder) {
    const events = {}
    for (const { unit, file } of await importFolder(folder)) {
        if (events[unit.name]) {
            throw new Error(`Event duplicado: ${unit.name} (${file})`)
        }
        events[unit.name] = unit
    }
    return events
}
