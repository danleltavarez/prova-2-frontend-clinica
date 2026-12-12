import AppointmentModel from '../Models/AppointmentModel.js'
import DoctorModel from '../Models/DoctorModel.js'
import SpecialtyModel from '../Models/SpecialtyModel.js'
import { HttpError } from '../../utils/httpError.js'
import { mergeDefined } from '../../utils/mergeDefined.js'

/** Consultas do usuário: o dono SEMPRE vem do token (userId), nunca do corpo */
const withDoctor = {
    model: DoctorModel,
    as: 'doctor',
    attributes: ['id', 'name', 'crm'],
    include: [{ model: SpecialtyModel, as: 'specialty', attributes: ['id', 'name'] }]
}

function listForUser(userId) {
    return AppointmentModel.findAll({ where: { user_id: userId }, include: [withDoctor], order: [['scheduled_at', 'ASC']] })
}

async function findForUser(userId, id) {
    const appointment = await AppointmentModel.findOne({ where: { id, user_id: userId }, include: [withDoctor] })
    if (!appointment) {
        throw new HttpError(404, 'Consulta não encontrada')
    }
    return appointment
}

async function validate({ doctor_id, scheduled_at, notes }) {
    const doctorId = Number(doctor_id)
    const date = new Date(scheduled_at)

    if (!doctorId || Number.isNaN(date.getTime())) {
        throw new HttpError(422, 'Informe o médico e uma data válida')
    }
    if (!(await DoctorModel.findByPk(doctorId))) {
        throw new HttpError(422, 'Médico inexistente')
    }
    return { doctor_id: doctorId, scheduled_at: date, notes: notes ? String(notes).trim() : null }
}

async function create(userId, body) {
    const data = await validate(body)
    const appointment = await AppointmentModel.create({ ...data, user_id: userId })
    return findForUser(userId, appointment.id)
}

async function update(userId, id, body) {
    const appointment = await findForUser(userId, id)
    const data = await validate(mergeDefined(appointment.toJSON(), body))
    await appointment.update(data)
    return findForUser(userId, id)
}

async function remove(userId, id) {
    const appointment = await findForUser(userId, id)
    await appointment.destroy()
}

export default { listForUser, findForUser, create, update, remove }
