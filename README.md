Hola Tulio, acá te dejo los pasos para levantar el proyecto en tu máquina sin dar muchas vueltas.

---

Estos son los requisitos que debes cumplir para que todo ande bien

- **Node.js**: v18 o superior.
- **PostgreSQL**: Tener el contenedor de Docker corriendo en el puerto 5432.

---

Usando estos comandos vas a clonar e instalar las dependencias necesarias.
git clone <URL_DEL_REPOSITORIO>
cd Pasantias
npm install

Crea un archivo .env en la raíz del proyecto (al lado del package.json) y poné la cadena de conexión a tu Postgres local:
DATABASE_URL="postgres://usuario:contraseña@localhost:5432/nombre_db"

Con esto se crean las tablas (items y item_types) automáticamente en tu base de datos:
npm run db:migrate

Ejecutá esto para cargar los tipos de ítems y un par de ítems de prueba para tener datos en la pantalla:
npm run db:seed

Y para levantar el proyecto usa:
npm run dev
Entrá a http://localhost:3000 en el navegador y estaria.
