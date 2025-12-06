import cloudinary from '../config/cloudinary'
import { UploadApiResponse } from 'cloudinary'

interface UploadResult {
  url: string
  publicId: string
}

/**
 * Sube una imagen a Cloudinary
 * @param file - Buffer o ruta del archivo
 * @param folder - Carpeta en Cloudinary (ej: 'inkari/products')
 * @returns URL pública y public_id de la imagen
 */
export const uploadImage = async (
  file: Express.Multer.File,
  folder: string = 'inkari'
): Promise<UploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 800, height: 800, crop: 'limit' }, // Limita tamaño máximo
          { quality: 'auto' }, // Optimiza calidad automáticamente
          { fetch_format: 'auto' } // Convierte a WebP si el navegador lo soporta
        ]
      },
      (error, result: UploadApiResponse) => {
        if (error) {
          reject(error)
        } else {
          resolve({
            url: result.secure_url,
            publicId: result.public_id
          })
        }
      }
    )

    // Envía el buffer al stream
    uploadStream.end(file.buffer)
  })
}

/**
 * Elimina una imagen de Cloudinary
 * @param publicId - ID público de la imagen en Cloudinary
 */
export const deleteImage = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (error) {
    console.error('Error al eliminar imagen de Cloudinary:', error)
    throw error
  }
}

/**
 * Extrae el public_id de una URL de Cloudinary
 * @param url - URL completa de Cloudinary
 * @returns public_id
 */
export const extractPublicId = (url: string): string | null => {
  try {
    // Ejemplo: https://res.cloudinary.com/demo/image/upload/v1234567890/inkari/products/abc123.jpg
    // Extrae: inkari/products/abc123
    const parts = url.split('/')
    const uploadIndex = parts.indexOf('upload')
    if (uploadIndex === -1) return null
    
    // Omite versión (v1234567890) si existe
    const pathParts = parts.slice(uploadIndex + 1)
    if (pathParts[0].startsWith('v')) {
      pathParts.shift()
    }
    
    // Quita extensión del último elemento
    const lastPart = pathParts[pathParts.length - 1]
    pathParts[pathParts.length - 1] = lastPart.split('.')[0]
    
    return pathParts.join('/')
  } catch (error) {
    console.error('Error extrayendo public_id:', error)
    return null
  }
}