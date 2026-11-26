import User from '../models/User'
import { v4 } from 'uuid'
import * as Yup from 'yup'

class UserController {
    async store(request, response) {

        const schema = Yup.object().shape({
            name: Yup.string().required(),
            email: Yup.string().email().required(),
            password: Yup.string().required().min(6),
        })

        try {
            await schema.validateSync(request.body, { abortEarly: false })
        } catch (err) {
            return response.status(400).json( { error: err.errors} )
        }

        const { name, email, password } = request.body

        const userExist = await User.findOne({
            where: { email },
        })

        if(userExist) {
            return response.status(400).json( { error: "User already exists"} )
        }

        // Cadastro público nunca cria admin — admins vêm de seed/promoção no banco.
        const user = await User.create({
            id: v4(),
            name,
            email,
            password,
            admin: false,
        })

        return response.status(201).json({ id: user.id, name, email, admin: false })
    }    
}

export default new UserController()