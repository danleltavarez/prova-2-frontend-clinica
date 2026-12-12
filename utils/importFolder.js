import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

/**
 * Importa o export default de todo arquivo .js de uma pasta (e das subpastas).
 * É a base dos loaders: o entrypoint não conhece nenhuma unidade; unidade nova = arquivo novo.
 */
export default async function importFolder(folder) {
    const entries = await fs.readdir(folder, { withFileTypes: true })
    const modules = []

    for (const entry of entries) {
        const fullPath = path.join(folder, entry.name)

        if (entry.isDirectory()) {
            modules.push(...await importFolder(fullPath))
            continue
        }
        if (!entry.name.endsWith('.js')) {
            continue
        }

        const { default: unit } = await import(pathToFileURL(fullPath).href)
        if (!unit || typeof unit.handle !== 'function') {
            continue
        }
        modules.push({ unit, file: fullPath })
    }

    return modules
}
