import Sequelize, { Model } from "sequelize";

class Page extends Model {
    static init(sequelize) {
        super.init(
            {
                slug: Sequelize.STRING,
                title: Sequelize.STRING,
                content: Sequelize.TEXT,
            },
            {
                sequelize,
                tableName: 'Pages'
            }
        )
        return this
    }
}

export default Page
