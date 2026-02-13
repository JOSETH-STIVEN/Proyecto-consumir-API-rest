// URL base de la PokeAPI
const API_BASE_URL = 'https://pokeapi.co/api/v2/pokemon';

// Variable para almacenar el ID del Pokémon actual
let currentPokemonId = 1;
const MAX_POKEMON = 1025; // Número máximo de Pokémon disponibles

// Elementos del DOM
const pokemonImage = document.getElementById('pokemonImage');
const pokemonName = document.getElementById('pokemonName');
const pokemonId = document.getElementById('pokemonId');
const pokemonType = document.getElementById('pokemonType');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const randomBtn = document.getElementById('randomBtn');
const pokemonCard = document.querySelector('.pokemon-card');

// Función para obtener datos del Pokémon desde la PokeAPI
async function fetchPokemon(id) {
    try {
        // Agregar efecto de carga a la tarjeta
        pokemonCard.style.opacity = '0.6';
        pokemonImage.style.filter = 'blur(5px)';
        
        const response = await fetch(`${API_BASE_URL}/${id}`);
        
        if (!response.ok) {
            throw new Error('Pokémon no encontrado');
        }
        
        const data = await response.json();
        displayPokemon(data);
        
    } catch (error) {
        console.error('Error al obtener el Pokémon:', error);
        pokemonName.textContent = 'Error';
        pokemonImage.src = '';
        pokemonType.textContent = 'No disponible';
    } finally {
        // Restaurar opacidad después de cargar
        pokemonCard.style.opacity = '1';
    }
}

// Función para mostrar los datos del Pokémon en la interfaz
function displayPokemon(pokemon) {
    // Actualizar nombre con animación
    pokemonName.textContent = pokemon.name;
    pokemonName.style.animation = 'none';
    
    // Forzar reflujo para reiniciar la animación
    setTimeout(() => {
        pokemonName.style.animation = 'fadeIn 0.6s ease-out';
    }, 10);
    
    // Actualizar ID con formato de tres dígitos
    pokemonId.textContent = `#${String(pokemon.id).padStart(3, '0')}`;
    
    // Actualizar imagen con efecto de transición
    pokemonImage.style.filter = 'blur(5px)';
    pokemonImage.src = pokemon.sprites.other['official-artwork'].front_default || 
                       pokemon.sprites.front_default || 
                       'https://via.placeholder.com/250';
    pokemonImage.alt = pokemon.name;
    
    // Remover blur cuando se carga la imagen
    pokemonImage.onload = function() {
        pokemonImage.style.filter = 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1))';
    }
    
    // Actualizar tipos (puede tener 1 o 2 tipos)
    const types = pokemon.types.map(typeInfo => typeInfo.type.name).join(', ');
    pokemonType.textContent = types;
}

// Función para ir al Pokémon anterior
function prevPokemon() {
    if (currentPokemonId > 1) {
        currentPokemonId--;
        fetchPokemon(currentPokemonId);
        updateButtonStates();
    }
}

// Función para ir al siguiente Pokémon
function nextPokemon() {
    if (currentPokemonId < MAX_POKEMON) {
        currentPokemonId++;
        fetchPokemon(currentPokemonId);
        updateButtonStates();
    }
}

// Función para generar un Pokémon aleatorio
function randomPokemon() {
    const randomId = Math.floor(Math.random() * MAX_POKEMON) + 1;
    currentPokemonId = randomId;
    fetchPokemon(currentPokemonId);
    updateButtonStates();
    
    // Agregar efecto visual especial al botón aleatorio
    randomBtn.style.animation = 'none';
    setTimeout(() => {
        randomBtn.style.animation = 'pulse 2s infinite';
    }, 10);
}

// Función para actualizar el estado de los botones
function updateButtonStates() {
    // Deshabilitar botón anterior si estamos en el primer Pokémon
    prevBtn.disabled = currentPokemonId <= 1;
    
    // Deshabilitar botón siguiente si estamos en el último Pokémon
    nextBtn.disabled = currentPokemonId >= MAX_POKEMON;
}

// Event listeners para los botones
prevBtn.addEventListener('click', prevPokemon);
randomBtn.addEventListener('click', randomPokemon);
nextBtn.addEventListener('click', nextPokemon);

// Cargar el primer Pokémon al iniciar y configurar la interfaz
window.addEventListener('load', () => {
    console.log('🔥 Pokédex cargada correctamente');
    fetchPokemon(currentPokemonId);
    updateButtonStates();
});

// BONUS: Agregar navegación con teclado
document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') prevPokemon();
    if (event.key === 'ArrowRight') nextPokemon();
});