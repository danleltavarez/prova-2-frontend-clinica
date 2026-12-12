import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const DoctorModel = sequelize.define('DoctorModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    specialty_id: { type: DataTypes.INTEGER, allowNull: true },
    name: { type: DataTypes.STRING, allowNull: false },
    crm: { type: DataTypes.STRING, allowNull: false, unique: true },
    bio: { type: DataTypes.TEXT, allowNull: true },
    photo: { type: DataTypes.TEXT, allowNull: true }
}, {
    tableName: 'doctors',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default DoctorModel
