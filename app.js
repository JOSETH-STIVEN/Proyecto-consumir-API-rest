// URL base de la PokeAPI
const API_BASE_URL = 'https://pokeapi.co/api/v2/pokemon';
const SPECIES_BASE_URL = 'https://pokeapi.co/api/v2/pokemon-species';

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
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

// Elementos para las estadísticas
const attackBar = document.getElementById('attackBar');
const defenseBar = document.getElementById('defenseBar');
const speedBar = document.getElementById('speedBar');
const hpBar = document.getElementById('hpBar');
const attackValue = document.getElementById('attackValue');
const defenseValue = document.getElementById('defenseValue');
const speedValue = document.getElementById('speedValue');
const hpValue = document.getElementById('hpValue');
const abilitiesContainer = document.getElementById('abilities');

// Variable para almacenar todos los Pokémon para búsqueda
let allPokemonList = [];

// Función para obtener lista de todos los Pokémon
async function loadAllPokemonList() {
    try {
        const response = await fetch(`${API_BASE_URL}?limit=${MAX_POKEMON}`);
        const data = await response.json();
        allPokemonList = data.results;
        console.log('✅ Lista de Pokémon cargada:', allPokemonList.length);
    } catch (error) {
        console.error('Error al cargar lista de Pokémon:', error);
    }
}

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
        // Cerrar búsqueda
        searchResults.classList.remove('active');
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
    currentPokemonId = pokemon.id;
    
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
    
    // Actualizar estadísticas con animación de barras
    displayStats(pokemon.stats);
    
    // Mostrar habilidades
    displayAbilities(pokemon.abilities);
}

// Función para mostrar las estadísticas con barras animadas
function displayStats(stats) {
    // Estadísticas base máxima para escalar las barras
    const MAX_STAT = 150;
    
    // Encontrar estadísticas específicas
    const hpStat = stats.find(s => s.stat.name === 'hp')?.base_stat || 0;
    const attackStat = stats.find(s => s.stat.name === 'attack')?.base_stat || 0;
    const defenseStat = stats.find(s => s.stat.name === 'defense')?.base_stat || 0;
    const speedStat = stats.find(s => s.stat.name === 'speed')?.base_stat || 0;
    
    // Calcular porcentajes
    const hpPercent = (hpStat / MAX_STAT) * 100;
    const attackPercent = (attackStat / MAX_STAT) * 100;
    const defensePercent = (defenseStat / MAX_STAT) * 100;
    const speedPercent = (speedStat / MAX_STAT) * 100;
    
    // Animar barras con retraso
    animateBar(hpBar, hpPercent, 100);
    animateBar(attackBar, attackPercent, 200);
    animateBar(defenseBar, defensePercent, 300);
    animateBar(speedBar, speedPercent, 400);
    
    // Mostrar valores
    setTimeout(() => {
        hpValue.textContent = hpStat;
        attackValue.textContent = attackStat;
        defenseValue.textContent = defenseStat;
        speedValue.textContent = speedStat;
    }, 100);
}

// Función para animar las barras
function animateBar(barElement, percentage, delay) {
    barElement.style.width = '0%';
    
    setTimeout(() => {
        barElement.style.transition = 'width 1s cubic-bezier(0.34, 1.56, 0.64, 1)';
        barElement.style.width = Math.min(percentage, 100) + '%';
    }, delay);
}

// Función para mostrar las habilidades
function displayAbilities(abilities) {
    abilitiesContainer.innerHTML = '';
    
    const abilityNames = abilities
        .map(abilityObj => abilityObj.ability.name)
        .slice(0, 3); // Mostrar máximo 3 habilidades
    
    abilityNames.forEach((ability, index) => {
        const abilityTag = document.createElement('span');
        abilityTag.className = 'ability-tag';
        abilityTag.textContent = ability.replace('-', ' ').toUpperCase();
        abilityTag.style.animationDelay = `${index * 0.1}s`;
        abilitiesContainer.appendChild(abilityTag);
    });
}

// FUNCIÓN DE BÚSQUEDA
function handleSearch(query) {
    if (query.trim().length === 0) {
        searchResults.classList.remove('active');
        return;
    }
    
    // Filtrar Pokémon que coincidan con la búsqueda
    const filtered = allPokemonList.filter(pokemon => 
        pokemon.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 10); // Mostrar máximo 10 resultados
    
    // Mostrar resultados
    if (filtered.length > 0) {
        searchResults.innerHTML = filtered.map(pokemon => {
            // Extraer ID de la URL
            const id = pokemon.url.split('/').filter(Boolean).pop();
            return `<div class="search-result-item" onclick="fetchPokemonById('${id}')">${pokemon.name} <span style="color: #888;">#${id}</span></div>`;
        }).join('');
        searchResults.classList.add('active');
    } else {
        searchResults.innerHTML = '<div class="search-result-item" style="color: #888;">No encontrado</div>';
        searchResults.classList.add('active');
    }
}

// Función para buscar Pokémon por ID desde búsqueda
function fetchPokemonById(id) {
    fetchPokemon(id);
    searchInput.value = '';
}

// Event listener para búsqueda en tiempo real
searchInput.addEventListener('input', (e) => {
    handleSearch(e.target.value);
});

// Cerrar búsqueda al hacer clic afuera
document.addEventListener('click', (e) => {
    if (e.target !== searchInput && e.target !== searchResults) {
        searchResults.classList.remove('active');
    }
});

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
    loadAllPokemonList();
    fetchPokemon(currentPokemonId);
    updateButtonStates();
});

// BONUS: Agregar navegación con teclado
document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') prevPokemon();
    if (event.key === 'ArrowRight') nextPokemon();
});