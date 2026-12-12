import UserModel from '../app/Models/UserModel.js'
import SpecialtyModel from '../app/Models/SpecialtyModel.js'
import DoctorModel from '../app/Models/DoctorModel.js'
import UserDoctorModel from '../app/Models/UserDoctorModel.js'
import AppointmentModel from '../app/Models/AppointmentModel.js'
import MessageModel from '../app/Models/MessageModel.js'

let isReady = false

export default function initRelations() {
    if (isReady) {
        return
    }
    isReady = true

    // 1×N: especialidade -> médicos
    SpecialtyModel.hasMany(DoctorModel, { foreignKey: 'specialty_id', as: 'doctors' })
    DoctorModel.belongsTo(SpecialtyModel, { foreignKey: 'specialty_id', as: 'specialty' })

    // N×N: usuário <-> médico, pela pivô user_doctors
    UserModel.belongsToMany(DoctorModel, { through: UserDoctorModel, foreignKey: 'user_id', otherKey: 'doctor_id', as: 'doctors' })
    DoctorModel.belongsToMany(UserModel, { through: UserDoctorModel, foreignKey: 'doctor_id', otherKey: 'user_id', as: 'patients' })

    // 1×N: usuário -> consultas; médico -> consultas
    UserModel.hasMany(AppointmentModel, { foreignKey: 'user_id', as: 'appointments' })
    AppointmentModel.belongsTo(UserModel, { foreignKey: 'user_id', as: 'user' })
    DoctorModel.hasMany(AppointmentModel, { foreignKey: 'doctor_id', as: 'appointments' })
    AppointmentModel.belongsTo(DoctorModel, { foreignKey: 'doctor_id', as: 'doctor' })

    // Mensagens: autor e sala (médico)
    MessageModel.belongsTo(UserModel, { foreignKey: 'user_id', as: 'user' })
    MessageModel.belongsTo(DoctorModel, { foreignKey: 'doctor_id', as: 'room' })
}
