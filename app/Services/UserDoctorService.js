import UserDoctorModel from '../Models/UserDoctorModel.js'
import DoctorModel from '../Models/DoctorModel.js'
import SpecialtyModel from '../Models/SpecialtyModel.js'
import { HttpError } from '../../utils/httpError.js'

/** N×N usuário <-> médico ("meus médicos"). Também decide quem pode entrar na sala do chat. */
async function listDoctors(userId) {
    const links = await UserDoctorModel.findAll({ where: { user_id: userId }, attributes: ['doctor_id'] })
    return DoctorModel.findAll({
        where: { id: links.map(({ doctor_id }) => doctor_id) },
        include: [{ model: SpecialtyModel, as: 'specialty', attributes: ['id', 'name'] }],
        order: [['name', 'ASC']]
    })
}

/** Associa um ou mais médicos (array de ids). Associações repetidas são ignoradas. */
async function attach(userId, doctorIds) {
    const ids = [...new Set((Array.isArray(doctorIds) ? doctorIds : [doctorIds]).map(Number))].filter((id) => id > 0)

    if (ids.length === 0) {
        throw new HttpError(422, 'Envie doctorIds: um array com os ids dos médicos')
    }

    const found = await DoctorModel.count({ where: { id: ids } })
    if (found !== ids.length) {
        throw new HttpError(422, 'Algum médico informado não existe')
    }

    await UserDoctorModel.bulkCreate(ids.map((doctorId) => ({ user_id: userId, doctor_id: doctorId })), { ignoreDuplicates: true })
    return listDoctors(userId)
}

async function detach(userId, doctorId) {
    const removed = await UserDoctorModel.destroy({ where: { user_id: userId, doctor_id: Number(doctorId) } })
    if (removed === 0) {
        throw new HttpError(404, 'Você não acompanha esse médico')
    }
}

async function isLinked(userId, doctorId) {
    const count = await UserDoctorModel.count({ where: { user_id: userId, doctor_id: Number(doctorId) } })
    return count > 0
}

export default { listDoctors, attach, detach, isLinked }
