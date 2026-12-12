import fs from 'node:fs/promises'
import path from 'node:path'
import DoctorModel from '../Models/DoctorModel.js'
import SpecialtyModel from '../Models/SpecialtyModel.js'
import CacheService from './CacheService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import { toPaginated } from '../../utils/paginate.js'
import { HttpError } from '../../utils/httpError.js'
import { mergeDefined } from '../../utils/mergeDefined.js'

const CACHE = 'doctors'
const QUEUE = 'sync-elastic'
const PHOTO_DIR = path.resolve(process.cwd(), 'storage', 'doctors')
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp']

const withSpecialty = { model: SpecialtyModel, as: 'specialty', attributes: ['id', 'name'] }

/** Listagem paginada com cache-aside: devolve { value, isHit } */
function list(pagination) {
    return CacheService.remember(CACHE, `${pagination.page}:${pagination.limit}`, async () => {
        const { rows, count } = await DoctorModel.findAndCountAll({
            include: [withSpecialty],
            order: [['name', 'ASC']],
            limit: pagination.limit,
            offset: pagination.offset,
            distinct: true
        })
        return toPaginated(pagination, count, rows.map((row) => row.toJSON()))
    })
}

async function findById(id) {
    const doctor = await DoctorModel.findByPk(id, { include: [withSpecialty] })
    if (!doctor) {
        throw new HttpError(404, 'Médico não encontrado')
    }
    return doctor
}

/** Busca vários pelos ids, mantendo a ordem pedida (a ordem de relevância do Elasticsearch) */
async function findByIds(ids) {
    const doctors = await DoctorModel.findAll({ where: { id: ids }, include: [withSpecialty] })
    const byId = new Map(doctors.map((doctor) => [doctor.id, doctor.toJSON()]))
    return ids.map((id) => byId.get(id)).filter(Boolean)
}

async function validate({ name, crm, bio, specialty_id }) {
    const cleanName = String(name ?? '').trim()
    const cleanCrm = String(crm ?? '').trim().toUpperCase()

    if (!cleanName || !cleanCrm) {
        throw new HttpError(422, 'Informe nome e CRM do médico')
    }

    const specialtyId = specialty_id ? Number(specialty_id) : null
    if (specialtyId && !(await SpecialtyModel.findByPk(specialtyId))) {
        throw new HttpError(422, 'Especialidade inexistente')
    }

    return { name: cleanName, crm: cleanCrm, bio: bio ? String(bio).trim() : null, specialty_id: specialtyId }
}

/** Depois de toda escrita: limpa o cache da listagem e entrega o SyncElasticJob (quem indexa é o worker) */
async function afterWrite(id) {
    await CacheService.invalidate(CACHE)
    await SyncElasticJob.dispatch(QUEUE, { id })
}

const translateUnique = (error) => {
    if (error.name === 'SequelizeUniqueConstraintError') {
        return new HttpError(409, 'Já existe um médico com esse CRM')
    }
    return error
}

async function create(body) {
    const data = await validate(body)
    const doctor = await DoctorModel.create(data).catch((error) => {
        throw translateUnique(error)
    })
    await afterWrite(doctor.id)
    return findById(doctor.id)
}

async function update(id, body) {
    const doctor = await findById(id)
    const data = await validate(mergeDefined(doctor.toJSON(), body))
    await doctor.update(data).catch((error) => {
        throw translateUnique(error)
    })
    await afterWrite(doctor.id)
    return findById(doctor.id)
}

async function removePhotoFile(fileName) {
    if (!fileName) {
        return
    }
    await fs.rm(path.join(PHOTO_DIR, fileName), { force: true })
}

async function remove(id) {
    const doctor = await findById(id)
    await doctor.destroy()
    await removePhotoFile(doctor.photo)
    await afterWrite(doctor.id)
}

/** Upload: valida a extensão, grava em storage/doctors (volume) e guarda o nome do arquivo no médico */
async function setPhoto(id, file) {
    if (!file || Array.isArray(file)) {
        throw new HttpError(400, 'Envie um único arquivo no campo "image"')
    }

    const extension = path.extname(file.name).toLowerCase()
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
        throw new HttpError(422, `Extensão inválida. Permitidas: ${ALLOWED_EXTENSIONS.join(', ')}`)
    }

    const doctor = await findById(id)
    const fileName = `${doctor.id}_${Date.now()}${extension}`

    await fs.mkdir(PHOTO_DIR, { recursive: true })
    await file.mv(path.join(PHOTO_DIR, fileName))
    await removePhotoFile(doctor.photo)
    await doctor.update({ photo: fileName })
    await CacheService.invalidate(CACHE)

    return findById(doctor.id)
}

/** Caminho do arquivo da foto, para o Controller devolver a imagem */
async function photoPath(id) {
    const doctor = await findById(id)
    if (!doctor.photo) {
        throw new HttpError(404, 'Este médico ainda não tem foto')
    }
    return path.join(PHOTO_DIR, doctor.photo)
}

async function allIds() {
    const doctors = await DoctorModel.findAll({ attributes: ['id'], order: [['id', 'ASC']] })
    return doctors.map(({ id }) => id)
}

export default { list, findById, findByIds, create, update, remove, setPhoto, photoPath, allIds }
