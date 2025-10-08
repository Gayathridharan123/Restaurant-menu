const menuGrid = document.getElementById('menu-items-grid');
const filterControls = document.getElementById('filter-controls');
const modal = document.getElementById('dish-modal');
const closeBtn = document.querySelector('.close-btn');
const modalDetails = document.getElementById('modal-details');
const searchInput = document.getElementById('menu-search');
const spinner = document.getElementById('loading-spinner');

let allMenu = []; 
let currentCategory = 'all';

// --- FEATURE: Dynamic Copyright Year ---
document.getElementById('current-year').textContent = new Date().getFullYear();

// --- 1. Data Fetching ---
async function loadMenu() {
    // Show spinner immediately
    menuGrid.innerHTML = '';
    menuGrid.appendChild(spinner);
    spinner.classList.add('show-spinner');

    try {
        const response = await fetch('assets/menu.json');
        if (!response.ok) throw new Error('Failed to load menu data.');
        
        allMenu = await response.json();
        
        spinner.classList.remove('show-spinner');

        filterAndSearch();
        setupEventListeners();
    } catch (error) {
        console.error("Error loading menu:", error);
        spinner.classList.remove('show-spinner');
        menuGrid.innerHTML = '<p style="text-align:center;">Oops! Menu loading failed. Please check your JSON file and local server connection.</p>'; 
    }
}

// --- 2. Rendering Function (With Image Error Handling) ---
function renderMenu(itemsToRender) {
    menuGrid.innerHTML = ''; 
    
    if (itemsToRender.length === 0) {
        menuGrid.innerHTML = '<p style="text-align: center; font-size: 1.2em;">No dishes found matching your criteria.</p>';
        return;
    }

    itemsToRender.forEach(item => {
        const card = document.createElement('div');
        card.classList.add('menu-card');
        card.setAttribute('data-category', item.category);

        const specialBadge = item.special 
            ? '<i class="fas fa-star special-icon" title="Chef\'s Special"></i>' 
            : '';
        
        card.innerHTML = `
            <img 
                src="${item.image}" 
                alt="${item.name}"
                onerror="this.onerror=null; this.src='assets/images/dish_fallback.jpg';"
            >
            <div class="dish-info">
                <h3>${item.name} ${specialBadge}</h3>
                <p class="price">₹${item.price.toFixed(2)}</p>
                <p class="description-short">${item.description.substring(0, 60)}...</p>
            </div>
        `;
        
        card.addEventListener('click', () => showDishModal(item));
        menuGrid.appendChild(card);
    });
}

// --- 3. Combined Filter and Search Logic ---
function filterAndSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    // 1. Filter by Category
    let filteredItems = currentCategory === 'all'
        ? allMenu
        : allMenu.filter(item => item.category === currentCategory);

    // 2. Filter by Search Term
    if (searchTerm) {
        filteredItems = filteredItems.filter(item => 
            item.name.toLowerCase().includes(searchTerm) || 
            item.description.toLowerCase().includes(searchTerm)
        );
    }

    renderMenu(filteredItems);
}


// --- 4. Modal View Logic ---
function showDishModal(item) {
    modalDetails.innerHTML = `
        <img src="${item.image}" alt="${item.name}" />
        <h2>${item.name}</h2>
        <p class="price large">₹${item.price.toFixed(2)}</p>
        <p>${item.description}</p>
        
        <button class="order-btn">Order Now / Call Us</button> `; 

    modal.style.display = 'block';
}

// --- 5. Event Listeners (Including Smooth Scroll) ---
function setupEventListeners() {
    // Listener for Filter Buttons
    filterControls.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-btn')) {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');

            currentCategory = e.target.getAttribute('data-filter');
            
            // Perform Filtering (search is kept active)
            filterAndSearch();

            // Smooth Scroll Logic
            const targetCategory = currentCategory === 'all' ? '.main-content-area' : `.menu-card[data-category="${currentCategory}"]`;
            const targetElement = document.querySelector(targetCategory);

            if (targetElement) {
                // Calculate offset: Scroll past the sticky navigation bar and add extra padding (20px)
                const offset = targetElement.offsetTop - document.getElementById('sticky-nav').offsetHeight - 20; 
                
                window.scrollTo({
                    top: offset,
                    behavior: 'smooth' 
                });
            }
        }
    });
    
    // Listener for Search Input
    searchInput.addEventListener('input', filterAndSearch);
    
    // Modal closing functions
    closeBtn.onclick = function() { modal.style.display = 'none'; modalDetails.innerHTML = ''; }
    window.onclick = function(event) { if (event.target == modal) { modal.style.display = 'none'; modalDetails.innerHTML = ''; } }
}

document.addEventListener('DOMContentLoaded', loadMenu);