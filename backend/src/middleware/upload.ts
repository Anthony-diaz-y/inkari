import multer from 'multer';
import { Request } from 'express';

// Configuración de multer para almacenar en memoria
const storage = multer.memoryStorage();

// Filtro para aceptar solo imágenes
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
	console.log('MimeType recibido:', file.mimetype);
	// Tipos MIME permitidos
	const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

	if (allowedTypes.includes(file.mimetype)) {
		cb(null, true);
	} else {
		cb(new Error('Tipo de archivo no permitido. Solo se aceptan imágenes (JPEG, PNG, WebP, GIF)'));
	}
};

// Configuración de multer
export const upload = multer({
	storage,
	fileFilter,
	limits: {
		fileSize: 15 * 1024 * 1024, // 15MB máximo
	},
});

// Middleware para manejo de errores de multer
export const handleMulterError = (err: any, req: Request, res: any, next: any) => {
	if (err instanceof multer.MulterError) {
		if (err.code === 'LIMIT_FILE_SIZE') {
			return res.status(400).json({ error: 'El archivo es demasiado grande. Máximo 5MB' });
		}
		return res.status(400).json({ error: `Error al subir archivo: ${err.message}` });
	}

	if (err) {
		return res.status(400).json({ error: err.message });
	}

	next();
};
