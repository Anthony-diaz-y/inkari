import { Sequelize } from 'sequelize-typescript'
import dotenv from 'dotenv'
dotenv.config()

// Importa el barrel (exporta modelos y setupAssociations)
import * as Models from '../models'

const sequelize = new Sequelize(process.env.DATABASE_URL!, {
  logging: false, // Deshabilitado
  dialectOptions: {
    ssl: { require: false }
  }
})

// Registrar solo las clases (excluir setupAssociations)
const modelList = Object.entries(Models)
  .filter(([key, val]) => key !== 'setupAssociations' && typeof val === 'function')
  .map(([_, val]) => val as any)

if (modelList.length) {
  sequelize.addModels(modelList)
  // Ahora que las clases están inicializadas, configurar associations
  if (typeof (Models as any).setupAssociations === 'function') {
    (Models as any).setupAssociations()
  }
}

export const syncDb = async (opts: { force?: boolean } = {}) => {
  if (process.env.NODE_ENV === 'production') {
    console.log('syncDb: modo production — no se sincroniza automáticamente');
    return;
  }

  try {
    await sequelize.authenticate()
    await sequelize.sync({ alter: true, force: !!opts.force })
    console.log('Base de datos sincronizada (alter:true)')
  } catch (err) {
    console.error('Error sincronizando la DB:', err)
    throw err
  }
}

export default sequelize