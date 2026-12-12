import dotenv from 'dotenv'
import initRelations from '../database/relations.js'

/** Inicializador comum a todos os entrypoints: variáveis de ambiente e relacionamentos dos Models */
export default function bootstrap() {
    dotenv.config({ quiet: true })
    initRelations()
}
