import Sequelize, { Model } from 'sequelize'

class Review extends Model {
    static init(sequelize) {
        super.init({
            product_id: { type: Sequelize.INTEGER, allowNull: false },
            user_id: { type: Sequelize.UUID, allowNull: false },
            rating: { type: Sequelize.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
            comment: Sequelize.TEXT
        }, { sequelize, tableName: 'Reviews' })
        return this
    }

    static associate(models) {
        this.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' })
        this.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' })
    }
}

export default Review
