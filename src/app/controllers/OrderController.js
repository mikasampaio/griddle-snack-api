import * as Yup from 'yup'
import Product from '../models/Product'
import Category from '../models/Category'
import Order from '../schemas/Order'
import User from '../models/User'
import { v4 as uuid } from 'uuid'

class OrderController {
    async store(request, response) {

        const schema = Yup.object().shape({
            customerName: Yup.string().trim().min(1),
            products: Yup.array().min(1).required().of(
                Yup.object().shape({
                    id: Yup.number().integer().positive().required(),
                    quantity: Yup.number().integer().positive().required()
                })
            ),
        })

        try {
            await schema.validateSync(request.body, { abortEarly: false })
        } catch (err) {
            return response.status(400).json({ error: err.errors })
        }

        const productsId = request.body.products.map(product => product.id)

        const updatedProducts = await Product.findAll({
            where: {
                id: productsId
            },
            include: [{
                model: Category,
                as: 'category',
                attributes: ['name']
            }]
        })

        if (updatedProducts.length !== new Set(productsId).size) {
            return response.status(400).json({ error: 'Produto não encontrado' })
        }

        const customerName = request.body.customerName?.trim()
        if (customerName) {
            const user = await User.findByPk(request.userId)
            if (!user?.admin) return response.status(401).json({ error: 'Sem permissão' })
        }

        const editedProducts = updatedProducts.map(product => {
            const productIndex = request.body.products.findIndex(
                (requestProduct) => requestProduct.id === product.id
            )

            const newProduct = {
                id: product.id,
                name: product.name,
                price: product.priceFinal,
                category: product.category.name,
                url: product.url,
                quantity: request.body.products[productIndex].quantity
            }

            return newProduct
        })

        const order = {
            user: {
                id: customerName ? `manual:${uuid()}` : request.userId,
                name: customerName || request.userName,
            },
            products: editedProducts,
            status: 'Pedido realizado',
        }

        const orderResponse = await Order.create(order)

        return response.status(201).json(orderResponse)
    }

    async index(request, response) {
        const allOrder = await Order.find()

        return response.json(allOrder)
    }

    async update(request, response) {
        const { id } = request.params
        const { status } = request.body

        const schema = Yup.object().shape({
            status: Yup.string().required()
        })

        try {
            await schema.validateSync(request.body, { abortEarly: false })
        } catch (err) {
            return response.status(400).json({ error: err.errors })
        }

        const { admin: isAdmin } = await User.findByPk(request.userId)

        if(!isAdmin) {
            return response.status(401).json()
        }

        try {
            await Order.updateOne({ _id: id }, { status })
        } catch (err) {
            return response.status(400).json({ error: err.message })
        }

        return response.json({ message: "Status was updated" })
    }
}

export default new OrderController()
