import SpecialtyModel from '../Models/SpecialtyModel.js'
import DoctorModel from '../Models/DoctorModel.js'
import CacheService from './CacheService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import { toPaginated } from '../../utils/paginate.js'
import { HttpError } from '../../utils/httpError.js'
import { mergeDefined } from '../../utils/mergeDefined.js'

const CACHE = 'specialties'

/** Listagem paginada com cache-aside: devolve { value, isHit } */
function list(pagination) {
    return CacheService.remember(CACHE, `${pagination.page}:${pagination.limit}`, async () => {
        const { rows, count } = await SpecialtyModel.findAndCountAll({
            order: [['name', 'ASC']],
            limit: pagination.limit,
            offset: pagination.offset
        })
        return toPaginated(pagination, count, rows.map((row) => row.toJSON()))
    })
}

async function findById(id) {
    const specialty = await SpecialtyModel.findByPk(id)
    if (!specialty) {
        throw new HttpError(404, 'Especialidade não encontrada')
    }
    return specialty
}

function validate({ name, description }) {
    const cleanName = String(name ?? '').trim()
    if (!cleanName) {
        throw new HttpError(422, 'Informe o nome da especialidade')
    }
    return { name: cleanName, description: description ? String(description).trim() : null }
}

/** Os médicos levam o nome da especialidade no índice: mudou a especialidade, reindexa os médicos dela */
async function resyncDoctorsOf(specialtyId) {
    const doctors = await DoctorModel.findAll({ where: { specialty_id: specialtyId }, attributes: ['id'] })
    await Promise.all(doctors.map(({ id }) => SyncElasticJob.dispatch('sync-elastic', { id })))
}

async function create(body) {
    try {
        const specialty = await SpecialtyModel.create(validate(body))
        await CacheService.invalidate(CACHE)
        return specialty
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            throw new HttpError(409, 'Já existe uma especialidade com esse nome')
        }
        throw error
    }
}

async function update(id, body) {
    const specialty = await findById(id)
    try {
        await specialty.update(validate(mergeDefined(specialty.toJSON(), body)))
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            throw new HttpError(409, 'Já existe uma especialidade com esse nome')
        }
        throw error
    }
    await CacheService.invalidate(CACHE, 'doctors')
    await resyncDoctorsOf(specialty.id)
    return specialty
}

async function remove(id) {
    const specialty = await findById(id)
    const doctors = await DoctorModel.findAll({ where: { specialty_id: specialty.id }, attributes: ['id'] })
    await specialty.destroy()
    await CacheService.invalidate(CACHE, 'doctors')
    await Promise.all(doctors.map(({ id: doctorId }) => SyncElasticJob.dispatch('sync-elastic', { id: doctorId })))
}

export default { list, findById, create, update, remove }
