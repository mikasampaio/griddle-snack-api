import { Router } from 'express'
import multer from 'multer'
import multerConfig from './config/multer'
import UserController from './app/controllers/UserController'
import SessionController from './app/controllers/SessionController'
import ProductController from './app/controllers/ProductController'
import authMiddlewares from './app/middlewares/auth'
import optionalAuth from './app/middlewares/optionalAuth'
import CategoryController from './app/controllers/CategoryController'
import OrderController from './app/controllers/OrderController'
import PageController from './app/controllers/PageController'
import SettingsController from './app/controllers/SettingsController'
import ReviewController from './app/controllers/ReviewController'

const routes = new Router()
const upload = multer(multerConfig)

routes.get('/', (req, res) => {
    return res.json({ message: 'API Railway' })
})

routes.post('/users', UserController.store)
routes.post('/sessions', SessionController.store)

// Leitura pública (vitrine não exige autenticação)
routes.get('/pages', PageController.index)
routes.get('/pages/:slug', PageController.show)
routes.get('/settings', SettingsController.show)
routes.get('/products', ProductController.index)
routes.get('/products/:id', ProductController.show)
routes.get('/products/:productId/reviews', ReviewController.index)
routes.get('/categories', CategoryController.index)

// Pedido: convidado ou logado (optionalAuth); acompanhamento público por id.
routes.post('/orders', optionalAuth, OrderController.store)
// "mine" antes de ":id" para não ser capturado como id.
routes.get('/orders/mine', authMiddlewares, OrderController.mine)
routes.get('/orders/:id', OrderController.show)

routes.use(authMiddlewares)

routes.post('/products/:productId/reviews', ReviewController.store)
routes.put('/products/:productId/reviews/:id', ReviewController.update)
routes.delete('/products/:productId/reviews/:id', ReviewController.delete)

// Gestão (admin)
routes.post('/pages', PageController.store)
routes.put('/pages/:slug', PageController.update)
routes.put('/settings', SettingsController.update)

routes.post('/products', upload.single('file'), ProductController.store)
routes.put('/products/:id', upload.single('file'), ProductController.update)
routes.delete('/products/:id', ProductController.delete)

routes.post('/categories', upload.single('file'), CategoryController.store)
routes.put('/categories/:id', upload.single('file'), CategoryController.update)
routes.delete('/categories/:id', CategoryController.delete)

routes.put('/orders/:id', OrderController.update)
routes.get('/orders', OrderController.index)

export default routes
