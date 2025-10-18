
const API_BASE_URL = 'https://fakestoreapi.com';


const [ , , method, resource, ...params ] = process.argv;


async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`);
        }
        const data = await response.json();
        return data;
    } catch (err) {
        console.error('❌ Error en la conexión con el inventario:', err.message);
        process.exit(1); 
    }
}




async function getAllBooks() {
    console.log('🔍 Buscando en todo el catálogo de libros...\n');

    const books = await fetchAPI('/products'); 
    console.log('📚 Catálogo completo obtenido:');
    console.log(JSON.stringify(books, null, 2));
}

async function getBookById(bookId) {
    if (isNaN(bookId)) {
        console.error('❌ El ID del libro debe ser un número.');
        process.exit(1);
    }
    
    console.log(`🔍 Consultando libro con ID de inventario: ${bookId}...\n`);
    const book = await fetchAPI(`/products/${bookId}`);
    console.log('📖 Libro encontrado:');
    console.log(JSON.stringify(book, null, 2));
}

async function createBook(titulo, precio, genero) {
    console.log('➕ Registrando nuevo libro en el inventario...\n');

    const priceNumber = parseFloat(precio);
    if (isNaN(priceNumber) || priceNumber <= 0) {
        console.error('❌ El precio debe ser un número válido mayor a 0.');
        process.exit(1);
    }

    const newBook = {
        title: titulo,
        price: priceNumber,
        category: genero,
        description: `Libro "${titulo}" (Género: ${genero})`,
        image: 'https://i.pravatar.cc' 
    };


    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json' 
        },
        body: JSON.stringify(newBook)
    };

    const result = await fetchAPI('/products', options);
    console.log('✅ Libro añadido exitosamente al inventario:');
    console.log(JSON.stringify(result, null, 2));
}


async function deleteBook(bookId) {
    if (isNaN(bookId)) {
        console.error('❌ El ID del libro debe ser un número.');
        process.exit(1);
    }
    
    console.log(`🗑️  Quitando libro con ID: ${bookId} del inventario...\n`);
    
    const options = {
        method: 'DELETE'
    };
    
    const result = await fetchAPI(`/products/${bookId}`, options);
    console.log('✅ Libro eliminado (esto es lo que devuelve la API):');
    console.log(JSON.stringify(result, null, 2));
}


function showHelp() {
    console.log(`
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      📚 GESTOR DE INVENTARIO - LIBRERÍA TECHLAB 📚
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Bienvenido al sistema de gestión de la librería.

  📋 COMANDOS DISPONIBLES:

  📦 Consultar todo el catálogo:
      npm run start GET libros

  🔍 Consultar un libro (por ID de inventario):
      npm run start GET libros/<bookId>
      Ejemplo: npm run start GET libros/15

  ➕ Añadir un nuevo libro:
      npm run start POST libros <titulo> <precio> <genero>
      Ejemplo: npm run start POST libros "El Aleph" 9500 "Ficcion"

  🗑️  Eliminar un libro (por ID de inventario):
      npm run start DELETE libros/<bookId>
      Ejemplo: npm run start DELETE libros/7
  `);
}
async function processCommand() {
    if (!method || !resource) {
        showHelp();
        process.exit(1);
    }

    const httpMethod = method.toUpperCase();


    let resourceBase = resource;
    let resourceId = null;

    if (resource.includes('/')) {
        const parts = resource.split('/');
        resourceBase = parts[0]; 
        resourceId = parts[1];  
    }

    if (resourceBase !== 'libros') {
        console.error(`❌ Recurso desconocido: "${resourceBase}". Solo se acepta "libros".`);
        showHelp();
        process.exit(1);
    }


    switch (httpMethod) {
        case 'GET':
            if (resourceId) {
        
                await getBookById(resourceId);
            } else {
            
                await getAllBooks();
            }
            break;

        case 'POST':
            const [titulo, precio, genero] = params;
            
    
            if (!titulo || !precio || !genero) {
                console.error('❌ Faltan parámetros. Uso: npm run start POST libros <titulo> <precio> <genero>');
                process.exit(1);
            }
            await createBook(titulo, precio, genero);
            break;

        case 'DELETE':
     
            if (resourceId) {
                await deleteBook(resourceId);
            } else {
                console.error('❌ Debes especificar el ID del libro. Uso: npm run start DELETE libros/<id>');
                process.exit(1);
            }
            break;

        default:
            console.error(`❌ Método no soportado: ${httpMethod}`);
            console.log('Métodos disponibles: GET, POST, DELETE');
            process.exit(1);
    }
}


processCommand();