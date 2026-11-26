import Sequelize, { Model } from "sequelize";

class Product extends Model {
    static init(sequelize) {
        super.init(
            {
                name: Sequelize.STRING,
                price: Sequelize.INTEGER,
                path: Sequelize.STRING,
                offer: Sequelize.BOOLEAN,
                discount_type: Sequelize.STRING, // 'percentage' | 'value'
                discount_value: Sequelize.INTEGER, // percent 1-100, or amount in the same unit as price
                discount_expires_at: Sequelize.DATE,
                description: Sequelize.TEXT,
                ingredients: { type: Sequelize.JSONB, defaultValue: [] },
                url: {
                    type: Sequelize.VIRTUAL,
                    get() {
                        return `http://localhost:3001/product-file/${this.path}`
                    }
                },
                discountActive: {
                    type: Sequelize.VIRTUAL,
                    get() {
                        if (!this.offer) return false
                        const exp = this.discount_expires_at
                        return !exp || new Date(exp) > new Date()
                    }
                },
                priceFinal: {
                    type: Sequelize.VIRTUAL,
                    get() {
                        if (!this.discountActive || !this.discount_type || !this.discount_value) return this.price
                        const final = this.discount_type === 'percentage'
                            ? Math.round(this.price * (1 - this.discount_value / 100))
                            : this.price - this.discount_value
                        return final > 0 && final < this.price ? final : this.price
                    }
                }
            },
            {
                sequelize,
                tableName: 'Products'
            }
        )
        return this
    }

    static associate(models) {
        this.belongsTo(models.Category, {
            foreignKey: 'category_id',
            as: 'category'
        })
        this.hasMany(models.Review, { foreignKey: 'product_id', as: 'reviews' })
    }
}

export default Product
