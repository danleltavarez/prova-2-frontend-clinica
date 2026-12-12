import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const SpecialtyModel = sequelize.define('SpecialtyModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true }
}, {
    tableName: 'specialties',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default SpecialtyModel
