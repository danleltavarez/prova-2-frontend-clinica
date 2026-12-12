import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Model da tabela pivô da N×N usuário <-> médico */
const UserDoctorModel = sequelize.define('UserDoctorModel', {
    user_id: { type: DataTypes.INTEGER, primaryKey: true },
    doctor_id: { type: DataTypes.INTEGER, primaryKey: true }
}, {
    tableName: 'user_doctors',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
})

export default UserDoctorModel
