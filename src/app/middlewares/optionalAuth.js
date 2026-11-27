import jwt from "jsonwebtoken";
import auth from "../../config/auth";

// Decodifica o token quando presente, mas não exige (permite convidado).
export default (request, _response, next) => {
    const authToken = request.headers.authorization

    if (authToken) {
        const token = authToken.split(" ")[1]
        try {
            const decoded = jwt.verify(token, auth.secretKey)
            request.userId = decoded.id
            request.userName = decoded.name
        } catch {
            // token inválido: segue como convidado
        }
    }

    return next()
}
