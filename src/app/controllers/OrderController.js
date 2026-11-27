import * as Yup from 'yup'
import Product from '../models/Product'
import Category from '../models/Category'
import Order from '../schemas/Order'
import User from '../models/User'
import { v4 as uuid } from 'uuid'

const PAYMENT_METHODS = ['Pix', 'Cartão na entrega', 'Dinheiro']

// Valida os dados do cliente (checkout de usuário logado ou convidado).
function validateCustomer(customer) {
    const errors = []
    if (!customer || typeof customer !== 'object') return ['Dados do cliente são obrigatórios']
    if (!customer.name?.trim()) errors.push('Nome é obrigatório')
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email || '')) errors.push('E-mail inválido')
    if (!customer.phone?.trim()) errors.push('Telefone é obrigatório')
    if (!customer.address?.trim()) errors.push('Endereço é obrigatório')
    if (!PAYMENT_METHODS.includes(customer.paymentMethod)) errors.push('Forma de pagamento inválida')
    return errors
}

class OrderController {
    async store(request, response) {

        const schema = Yup.object().shape({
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

        const { customerName, customer } = request.body

        // Pedido manual (admin) não precisa de contato; demais exigem dados do cliente.
        if (customerName) {
            const admin = await User.findByPk(request.userId)
            if (!admin?.admin) return response.status(401).json({ error: 'Sem permissão' })
        } else {
            const customerErrors = validateCustomer(customer)
            if (customerErrors.length) return response.status(400).json({ error: customerErrors })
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

        const editedProducts = updatedProducts.map(product => {
            const productIndex = request.body.products.findIndex(
                (requestProduct) => requestProduct.id === product.id
            )

            return {
                id: product.id,
                name: product.name,
                price: product.priceFinal,
                category: product.category.name,
                url: product.url,
                quantity: request.body.products[productIndex].quantity
            }
        })

        // Define o dono do pedido: admin manual, usuário logado ou convidado (conta prévia).
        let orderUser
        let orderCustomer
        if (customerName) {
            orderUser = { id: `manual:${uuid()}`, name: customerName.trim() }
        } else if (request.userId) {
            orderUser = { id: request.userId, name: customer.name.trim() }
            orderCustomer = customer
        } else {
            let guest = await User.findOne({ where: { email: customer.email } })
            if (!guest) {
                // Conta prévia: sem senha utilizável (login só após cadastro real).
                guest = await User.create({
                    name: customer.name.trim(),
                    email: customer.email,
                    password: uuid(),
                    admin: false,
                })
            }
            orderUser = { id: guest.id, name: customer.name.trim() }
            orderCustomer = customer
        }

        const orderResponse = await Order.create({
            user: orderUser,
            customer: orderCustomer,
            products: editedProducts,
            status: 'Pedido realizado',
        })

        return response.status(201).json(orderResponse)
    }

    async index(request, response) {
        const allOrder = await Order.find()

        return response.json(allOrder)
    }

    // Pedidos do usuário logado.
    async mine(request, response) {
        const orders = await Order.find({ 'user.id': request.userId }).sort({ createdAt: -1 })

        return response.json(orders)
    }

    // Público: usado na tela de acompanhamento.
    async show(request, response) {
        try {
            const order = await Order.findById(request.params.id)
            if (!order) return response.status(404).json({ error: 'Pedido não encontrado' })
            return response.json(order)
        } catch {
            return response.status(400).json({ error: 'Id inválido' })
        }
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
