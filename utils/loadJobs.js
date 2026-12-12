import importFolder from './importFolder.js'

/** Varre app/Jobs e devolve o mapa: nome do Job -> handle */
export default async function loadJobs(folder) {
    const jobs = {}
    for (const { unit, file } of await importFolder(folder)) {
        if (jobs[unit.name]) {
            throw new Error(`Job duplicado: ${unit.name} (${file})`)
        }
        jobs[unit.name] = unit.handle
    }
    return jobs
}
