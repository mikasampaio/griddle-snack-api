import * as Yup from 'yup'
import Product from '../models/Product'
import Category from '../models/Category'
import User from '../models/User'
import Review from '../models/Review'
import { fn, col } from 'sequelize'

function parsedIngredients(body) {
    if (body.ingredients === undefined) return body
    try {
        return { ...body, ingredients: body.ingredients ? JSON.parse(body.ingredients) : [] }
    } catch {
        return { ...body, ingredients: [] }
    }
}

// multipart sends unused fields as '' — treat them as absent so validation/update skip them
function normalizeBody(raw) {
    const body = parsedIngredients(raw)
    for (const key of ['discount_type', 'discount_value', 'discount_expires_at']) {
        if (body[key] === '') body[key] = undefined
    }
    return body
}

const discountSchema = {
    offer: Yup.boolean(),
    discount_type: Yup.string().oneOf(['percentage', 'value'])
        .when('offer', { is: true, then: schema => schema.required('Informe o tipo de desconto') }),
    discount_value: Yup.number().integer().positive()
        .when('offer', { is: true, then: schema => schema.required('Informe o valor do desconto') })
        .when('discount_type', { is: 'percentage', then: schema => schema.max(100, 'Percentual de desconto não pode passar de 100') }),
    discount_expires_at: Yup.date().nullable()
}

// null out discount fields when offer is off; return {} when offer wasn't sent so a partial update leaves them untouched
function discountFields(body) {
    if (body.offer === undefined) return {}
    const on = body.offer === true || body.offer === 'true'
    return {
        discount_type: on ? body.discount_type ?? null : null,
        discount_value: on ? body.discount_value ?? null : null,
        discount_expires_at: on ? body.discount_expires_at ?? null : null
    }
}

async function ratingsFor(productIds) {
    if (!productIds.length) return new Map()
    const rows = await Review.findAll({
        attributes: ['product_id', [fn('AVG', col('rating')), 'averageRating'], [fn('COUNT', col('id')), 'reviewCount']],
        where: { product_id: productIds },
        group: ['product_id'],
        raw: true
    })
    return new Map(rows.map(row => [row.product_id, {
        averageRating: Math.round(Number(row.averageRating) * 10) / 10,
        reviewCount: Number(row.reviewCount)
    }]))
}

function withRating(product, ratings) {
    return { ...product.toJSON(), ...(ratings.get(product.id) || { averageRating: null, reviewCount: 0 }) }
}

class ProductController {
    async store(request, response) {
        const schema = Yup.object().shape({
            name: Yup.string().required(),
            price: Yup.number().required(),
            category_id: Yup.number().required(),
            offer: Yup.boolean(),
            description: Yup.string(),
            ingredients: Yup.array().of(Yup.string().strict().required()),
            ...discountSchema
        })

        const body = normalizeBody(request.body)

        try {
            await schema.validate(body, { abortEarly: false })
        } catch (err) {
            return response.status(400).json({ error: err.errors })
        }

        const { admin: isAdmin } = await User.findByPk(request.userId)

        if (!isAdmin) {
            return response.status(401).json()
        }

        if (!request.file) return response.status(400).json({ error: 'Imagem obrigatória' })
        const { filename: path } = request.file

        const { name, price, category_id, offer, description, ingredients = [] } = body
        const discount = discountFields(body)

        if (discount.discount_type === 'value' && Number(discount.discount_value) >= Number(price)) {
            return response.status(400).json({ error: ['Desconto não pode ser maior ou igual ao preço'] })
        }

        const product = await Product.create({
            name,
            price,
            category_id,
            path,
            offer,
            description,
            ingredients,
            ...discount
        })

        return response.json(product)
    }

    async index(request, response) {
        const products = await Product.findAll({
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'name']
                }]
        })

        const ratings = await ratingsFor(products.map(product => product.id))
        return response.json(products.map(product => withRating(product, ratings)))
    }

    async show(request, response) {
        const product = await Product.findByPk(request.params.id, {
            include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
        })
        if (!product) return response.status(404).json({ error: 'Produto não encontrado' })
        const ratings = await ratingsFor([product.id])
        return response.json(withRating(product, ratings))
    }

    async update(request, response) {
        const schema = Yup.object().shape({
            name: Yup.string(),
            price: Yup.number(),
            category_id: Yup.number(),
            offer: Yup.boolean(),
            description: Yup.string(),
            ingredients: Yup.array().of(Yup.string().strict().required()),
            ...discountSchema
        })

        const body = normalizeBody(request.body)

        try {
            await schema.validate(body, { abortEarly: false })
        } catch (err) {
            return response.status(400).json({ error: err.errors })
        }

        const { admin: isAdmin } = await User.findByPk(request.userId)

        if (!isAdmin) {
            return response.status(401).json()
        }

        const { id } = request.params

        const products = await Product.findByPk(id)

        if (!products) {
            return response.status(401).json({ error: "Make sure your products id is correct" })
        }

        let path
        if (request.file) {
            path = request.file.filename
        }

        const { name, price, category_id, offer, description, ingredients } = body

        await Product.update({
            name,
            price,
            category_id,
            path,
            offer,
            description,
            ingredients,
            ...discountFields(body)
        }, {
            where: { id }
        })

        return response.status(200).json()
    }

    async delete(request, response) {
        const { admin: isAdmin } = await User.findByPk(request.userId)

        if (!isAdmin) {
            return response.status(401).json()
        }

        const { id } = request.params

        const product = await Product.findByPk(id)

        if (!product) {
            return response.status(400).json({ error: "Make sure your product id is correct" })
        }

        await Product.destroy({ where: { id } })

        return response.status(204).json()
    }
}

export default new ProductController()
