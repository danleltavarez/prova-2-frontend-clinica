import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const MessageModel = sequelize.define('MessageModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    doctor_id: { type: DataTypes.INTEGER, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    text: { type: DataTypes.TEXT, allowNull: false },
    sent_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
    tableName: 'messages',
    timestamps: false
})

export default MessageModel
