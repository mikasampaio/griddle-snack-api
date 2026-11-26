import * as Yup from 'yup'
import Page from '../models/Page'
import User from '../models/User'

class PageController {
    async index(request, response) {
        const pages = await Page.findAll({
            attributes: ['id', 'slug', 'title', 'content', 'updatedAt'],
            order: [['title', 'ASC']],
        })

        return response.json(pages)
    }

    async show(request, response) {
        const { slug } = request.params

        const page = await Page.findOne({ where: { slug } })

        if (!page) {
            return response.status(404).json({ error: 'Page not found' })
        }

        return response.json(page)
    }

    async store(request, response) {
        const schema = Yup.object().shape({
            slug: Yup.string().required(),
            title: Yup.string().required(),
            content: Yup.string().required(),
        })

        try {
            await schema.validateSync(request.body, { abortEarly: false })
        } catch (err) {
            return response.status(400).json({ error: err.errors })
        }

        const { admin: isAdmin } = await User.findByPk(request.userId)

        if (!isAdmin) {
            return response.status(401).json()
        }

        const { slug, title, content } = request.body

        const pageExists = await Page.findOne({ where: { slug } })

        if (pageExists) {
            return response.status(400).json({ error: 'Page slug already exists' })
        }

        const page = await Page.create({ slug, title, content })

        return response.status(201).json(page)
    }

    async update(request, response) {
        const schema = Yup.object().shape({
            title: Yup.string(),
            content: Yup.string(),
        })

        try {
            await schema.validateSync(request.body, { abortEarly: false })
        } catch (err) {
            return response.status(400).json({ error: err.errors })
        }

        const { admin: isAdmin } = await User.findByPk(request.userId)

        if (!isAdmin) {
            return response.status(401).json()
        }

        const { slug } = request.params

        const page = await Page.findOne({ where: { slug } })

        if (!page) {
            return response.status(404).json({ error: 'Page not found' })
        }

        const { title, content } = request.body

        await page.update({ title, content })

        return response.json(page)
    }
}

export default new PageController()
