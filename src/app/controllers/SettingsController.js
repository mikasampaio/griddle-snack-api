import Settings from '../models/Settings'
import User from '../models/User'

class SettingsController {
    async show(request, response) {
        const settings = await Settings.findOne({ order: [['id', 'ASC']] })

        return response.json(settings ? settings.data : {})
    }

    async update(request, response) {
        const { data } = request.body

        if (typeof data !== 'object' || data === null || Array.isArray(data)) {
            return response.status(400).json({ error: 'Invalid settings payload' })
        }

        const { admin: isAdmin } = await User.findByPk(request.userId)

        if (!isAdmin) {
            return response.status(401).json()
        }

        let settings = await Settings.findOne({ order: [['id', 'ASC']] })

        if (!settings) {
            settings = await Settings.create({ data })
        } else {
            await settings.update({ data })
        }

        return response.json(settings.data)
    }
}

export default new SettingsController()
