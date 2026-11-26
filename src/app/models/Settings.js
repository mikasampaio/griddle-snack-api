import Sequelize, { Model } from "sequelize";

class Settings extends Model {
    static init(sequelize) {
        super.init(
            {
                data: Sequelize.JSONB,
            },
            {
                sequelize,
                tableName: 'Settings'
            }
        )
        return this
    }
}

export default Settings
