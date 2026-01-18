import 'reflect-metadata'; // 👈 ¡IMPORTANTE! Esto debe ir PRIMERO que todo
import colors from 'colors';
import server from './server';

const port = process.env.PORT || 4000;

server.listen(port, () => {
	console.log(colors.cyan.bold(`🚀 REST API Inkari ejecutándose en: http://localhost:${port}`));
});
