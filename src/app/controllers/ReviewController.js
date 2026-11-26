import * as Yup from 'yup'
import { UniqueConstraintError } from 'sequelize'
import Review from '../models/Review'
import Product from '../models/Product'
import User from '../models/User'

const schema = Yup.object().shape({
    rating: Yup.number().integer().min(1).max(5).required(),
    comment: Yup.string().nullable()
})

async function validated(body, response) {
    try {
        return await schema.validate(body, { abortEarly: false, stripUnknown: true })
    } catch (error) {
        response.status(400).json({ error: error.errors })
        return null
    }
}

class ReviewController {
    async index(request, response) {
        const product = await Product.findByPk(request.params.productId)
        if (!product) return response.status(404).json({ error: 'Produto não encontrado' })
        const reviews = await Review.findAll({
            where: { product_id: product.id },
            include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
            order: [['createdAt', 'DESC']]
        })
        return response.json(reviews)
    }

    async store(request, response) {
        const data = await validated(request.body, response)
        if (!data) return
        const product = await Product.findByPk(request.params.productId)
        if (!product) return response.status(404).json({ error: 'Produto não encontrado' })
        const existing = await Review.findOne({ where: { product_id: product.id, user_id: request.userId } })
        if (existing) return response.status(409).json({ error: 'Você já avaliou este produto' })
        try {
            const review = await Review.create({ ...data, product_id: product.id, user_id: request.userId })
            return response.status(201).json(review)
        } catch (error) {
            if (error instanceof UniqueConstraintError) return response.status(409).json({ error: 'Você já avaliou este produto' })
            throw error
        }
    }

    async update(request, response) {
        const review = await Review.findByPk(request.params.id)
        if (!review) return response.status(404).json({ error: 'Avaliação não encontrada' })
        if (review.product_id !== Number(request.params.productId)) return response.status(404).json({ error: 'Avaliação não encontrada' })
        if (review.user_id !== request.userId) return response.status(401).json({ error: 'Sem permissão' })
        const data = await validated(request.body, response)
        if (!data) return
        await review.update(data)
        return response.json(review)
    }

    async delete(request, response) {
        const review = await Review.findByPk(request.params.id)
        if (!review || review.product_id !== Number(request.params.productId)) return response.status(404).json({ error: 'Avaliação não encontrada' })
        if (review.user_id !== request.userId) return response.status(401).json({ error: 'Sem permissão' })
        await review.destroy()
        return response.status(204).send()
    }
}

export default new ReviewController()
