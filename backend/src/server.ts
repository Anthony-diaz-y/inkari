import colors from 'colors'
import express from 'express'
import morgan from 'morgan'
import cors from 'cors'
import uploadRouter from './routes/uploadRouter'
import { errorHandler } from './middleware/errorHandler'

// ... otras rutas

import { syncDb } from './config/db'

// Routers
import authRouter from './routes/authRouter'
import adminRouter from './routes/admin'
import clientRouter from './routes/clientRouter'
//import orderRouter from './routes/orderRouter' // 👈 1. IMPORTA ESTO

const app = express()

async function connectDB() {
  try {
    await syncDb()
    console.log(colors.blue.bold('Conexión exitosa a la BD'))
  } catch (error) {
    console.log(colors.red.bold('Falló la conexión a la BD'))
    console.error(error)
  }
}

connectDB()

// Middlewares
app.use(cors())
app.use(morgan('dev'))

app.use(express.json())

// Rutas
app.use('/api/auth', authRouter)
app.use('/api/admin', adminRouter)
app.use('/api/upload', uploadRouter)
app.use('/api/client', clientRouter)
//app.use('/api/orders', orderRouter) // 👈 2. REGISTRA LA RUTA AQUÍ

// Middleware de manejo de errores
app.use(errorHandler)

export default app