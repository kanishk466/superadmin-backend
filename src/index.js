
import express from 'express'
import morgan from 'morgan'
import cors from 'cors'
import helmet from 'helmet'
import { config } from './config.js'
import { errorHandler } from './middleware/error.js'
import superadminRoutes from './routes/superadmin.js'

const app = express()
app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(morgan('dev'))

app.get('/health', (req, res) => res.json( `Service Is Running ` ))
app.use('/api/superadmin', superadminRoutes)
app.use(errorHandler)

app.listen(config.port, () => {
  console.log(`SuperAdmin API listening on http://localhost:${config.port}`)
})
