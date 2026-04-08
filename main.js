document.addEventListener('DOMContentLoaded', () => {
    try {
        // --- SELECCIÓN DE ELEMENTOS DEL DOM ---
        const locationSelectionScreen = document.getElementById('location-selection-screen');
        const orderScreen = document.getElementById('order-screen');
        const locationNameInput = document.getElementById('location-name-input');
        const orderDateInput = document.getElementById('order-date-input');
        const categorySelect = document.getElementById('category-select');
        const themeToggle = document.getElementById('theme-toggle');
        const toastContainer = document.getElementById('toast-container');
        const categoryName = document.getElementById('category-name');
        const productItems = document.getElementById('product-items');
        const orderItems = document.getElementById('order-items');
        const backToLocationSelectionButton = document.getElementById('back-to-location-selection');
        const addCustomProductButton = document.getElementById('add-custom-product-button');
        const viewOrderButton = document.getElementById('view-order-button');
        const searchInput = document.getElementById('product-search-input');

        // Modal de Resumen de Pedido
        const orderSummaryModal = document.getElementById('order-summary-modal');
        const closeSummaryButton = document.getElementById('close-summary-button');
        const confirmOrderButton = document.getElementById('confirm-order-button');

        // Modal de Agregar Producto
        const addProductModal = document.getElementById('add-product-modal');
        const newProductForm = document.getElementById('new-product-form');
        const closeAddProductButton = document.getElementById('close-add-product-button');
        const cancelAddProductButton = document.getElementById('cancel-add-product-button');

        // --- DATOS DE LA APLICACIÓN ---
        const products = {
            Fábrica: fabricaProducts,
            Cocina: cocinaProducts,
            Tienda: tiendaProducts,
        };

        let currentOrders = [];
        let currentLocation = '';
        let currentCategory = '';

        // --- FUNCIONES PRINCIPALES ---


        // --- UTILIDADES ---

        // Colores por categoría
        function getCategoryColor(category) {
            const map = {
                aseo: '#4fc3f7',
                insumos: '#81c784',
                otros: '#ffb74d',
                alimentos: '#e57373',
                bebidas: '#9575cd',
                limpieza: '#4dd0e1',
                cocina: '#f06292',
                panaderia: '#a1887f',
                lácteos: '#fff176',
                lacteos: '#fff176',
            };
            return map[category?.toLowerCase()] || 'var(--primary-color)';
        }

        // Badge contador de pedidos
        function updateOrderBadge() {
            const badge = document.getElementById('order-badge');
            if (!badge) return;
            const count = currentOrders.filter(o => (o.pedido || 0) > 0).length;
            if (count > 0) {
                badge.textContent = count;
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }

        function showToast(message, type = 'info') {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.textContent = message;
            toastContainer.appendChild(toast);

            setTimeout(() => {
                if (toastContainer.contains(toast)) {
                    toastContainer.removeChild(toast);
                }
            }, 3500);
        }

        // --- SISTEMA MODO OSCURO ---
        const currentTheme = localStorage.getItem('theme') || 'light';
        if (currentTheme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggle.textContent = '☀️';
        }

        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            if (document.body.classList.contains('dark-mode')) {
                localStorage.setItem('theme', 'dark');
                themeToggle.textContent = '☀️';
            } else {
                localStorage.setItem('theme', 'light');
                themeToggle.textContent = '🌙';
            }
        });

        // --- MODAL DE AYUDA ---
        const helpToggle = document.getElementById('help-toggle');
        const helpModal = document.getElementById('help-modal');
        const closeHelpButton = document.getElementById('close-help-button');

        if (helpToggle && helpModal) {
            helpToggle.addEventListener('click', () => helpModal.classList.remove('hidden'));
            closeHelpButton?.addEventListener('click', () => helpModal.classList.add('hidden'));
            helpModal.addEventListener('click', (e) => {
                if (e.target === helpModal) helpModal.classList.add('hidden');
            });
        }

        // --- LOCAL STORAGE PEDIDOS ---
        function saveOrdersLocally() {
            if (currentLocation) {
                localStorage.setItem(`orders_${currentLocation}`, JSON.stringify(currentOrders));
            }
        }

        function loadOrdersLocally() {
            if (currentLocation) {
                const saved = localStorage.getItem(`orders_${currentLocation}`);
                if (saved) {
                    try {
                        currentOrders = JSON.parse(saved);
                    } catch (e) {
                        console.error('Error parseando JSON de autoguardado', e);
                        currentOrders = [];
                    }
                }
            }
        }

        function showOrderScreen(location) {
            if (!products[location]) {
                showToast(`No se encontró la ubicación "\${location}".`, "error");
                return;
            }

            currentLocation = location;
            currentOrders = [];

            // Eliminar carrito "fantasma" de sesiones previas al entrar directamente:
            // loadOrdersLocally(); 
            saveOrdersLocally(); // Forzar vaciado de memoria

            locationSelectionScreen.classList.add('hidden');
            orderScreen.classList.remove('hidden');
            locationNameInput.value = location;
            orderDateInput.value = new Date().toISOString().slice(0, 10);

            renderTabsAndProducts();
            updateOrderSummary();
            updateOrderBadge();

            // Mensaje de bienvenida personalizado según la sección
            const welcomeMessages = {
                'Tienda':  '🏪 ¡Bienvenido a Tienda! Lista para gestionar tus pedidos.',
                'Cocina':  '🍳 ¡Bienvenido a Cocina! A cocinar pedidos perfectos.',
                'Fábrica': '🏭 ¡Bienvenido a Fábrica! Todo bajo control desde aquí.',
            };
            const msg = welcomeMessages[location] || `👋 ¡Bienvenido a ${location}!`;
            setTimeout(() => showToast(msg, 'success'), 300);

            // Forzar subida del scroll, para no aparecer en el fondo de la lista
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function renderTabsAndProducts() {
            const locationCategories = Object.keys(products[currentLocation] || {});
            renderCategorySelect(locationCategories);

            currentCategory = '';
            categorySelect.value = '';
            if (categoryName) categoryName.textContent = '';
            displayProducts();
        }

        function showLocationSelectionScreen() {
            // Vaciar el pedido al salir, para que no guarde basura de una sesión abortada
            currentOrders = [];
            saveOrdersLocally();

            orderScreen.classList.add('hidden');
            locationSelectionScreen.classList.remove('hidden');
            currentCategory = '';
            updateOrderSummary();
            categorySelect.innerHTML = '';
        }

        function renderCategorySelect(categories) {
            categorySelect.innerHTML = '<option value="" disabled selected>Selecciona una categoría...</option>';
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
                categorySelect.appendChild(option);
            });
        }

        function selectCategory(category) {
            currentCategory = category;
            if (categoryName) {
                categoryName.textContent = category.charAt(0).toUpperCase() + category.slice(1);
            }
            categorySelect.value = category;
            if (searchInput) searchInput.value = '';
            displayProducts();
        }

        function displayProducts() {
            const emptyState = document.getElementById('empty-category-state');
            const listHeader = document.getElementById('product-list-header');
            const tableContainer = document.getElementById('table-container');

            productItems.innerHTML = '';
            const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';
            
            if (!searchTerm && !currentCategory) {
                if (emptyState) emptyState.classList.remove('hidden');
                if (listHeader) listHeader.classList.add('hidden');
                if (tableContainer) tableContainer.classList.add('hidden');
                return;
            } else {
                if (emptyState) emptyState.classList.add('hidden');
                if (listHeader) listHeader.classList.remove('hidden');
                if (tableContainer) tableContainer.classList.remove('hidden');
            }

            let productsToList = [];

            if (searchTerm) {
                if (categoryName) categoryName.textContent = `Búsqueda: "${searchTerm}"`;
                for (const category in products[currentLocation]) {
                    const products_in_category = products[currentLocation][category].map(p => ({ ...p, category }));
                    productsToList.push(...products_in_category.filter(p => p.producto.toLowerCase().includes(searchTerm)));
                }
            } else if (products[currentLocation][currentCategory]) {
                if (categoryName) categoryName.textContent = currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1);
                productsToList = products[currentLocation][currentCategory].map(p => ({ ...p, category: currentCategory }));
            }

            // Ordenar A→Z por nombre de producto
            productsToList.sort((a, b) => a.producto.localeCompare(b.producto, 'es'));

            if (productsToList.length === 0) {
                productItems.innerHTML = '<tr><td colspan="8">No hay productos que coincidan.</td></tr>';
                return;
            }

            productsToList.forEach(product => {
                const isManual = product.sku.startsWith('MANUAL-');
                // Utilizamos el código de barras como UID infalible interno (ya que descubrimos que los SKU vienen repetidos)
                // Para productos agregados manualmente el SKU autogenerado sí era único, así que ese lo dejamos
                const uid = isManual ? product.sku : product.codigobarras;
                
                const tr = document.createElement('tr');
                tr.dataset.uid = uid;
                tr.dataset.sku = product.sku; // Mantenemos data-sku solo por si acaso
                const order = currentOrders.find(o => o.uid === uid || o.sku === product.sku);

                // Resaltar tarjeta si tiene pedido activo
                if (order && (order.pedido > 0 || order.stock > 0)) {
                    tr.classList.add('has-order');
                }

                const skuDisplay = isManual ? 'Sin informacion' : product.sku;
                const disabledAttribute = isManual ? 'disabled' : '';
                const catColor = getCategoryColor(product.category);

                tr.innerHTML = `
                    <td data-label="SKU">${skuDisplay}</td>
                    <td data-label="Código">${product.codigobarras}</td>
                    <td data-label="Producto">
                        <span class="cat-badge" style="background:${catColor}">${product.category}</span>
                        ${product.producto}
                    </td>
                    <td data-label="Marca">${product.marca}</td>
                    <td data-label="Categoría">${product.category}</td>
                    <td data-label="UM">${product.um}</td>
                    <td data-label="Cantidad">
                        <div class="input-wrapper">
                            <input type="number" class="pedido-input" min="0" value="${order ? order.pedido : ''}" ${disabledAttribute}>
                            ${!isManual ? '<button class="clear-btn" data-target="pedido" tabindex="-1" title="Limpiar">✕</button>' : ''}
                        </div>
                    </td>
                    <td data-label="Stock">
                        <div class="input-wrapper">
                            <input type="number" class="stock-input" min="0" value="${order ? order.stock : ''}" ${disabledAttribute}>
                            ${!isManual ? '<button class="clear-btn" data-target="stock" tabindex="-1" title="Limpiar">✕</button>' : ''}
                        </div>
                    </td>
                    <td data-label="Agregar">
                        ${!isManual ? `<button class="add-to-order-btn" title="Agregar al pedido">✔ Agregar</button>` : '<span style="font-size:0.75rem;opacity:0.5">Manual</span>'}
                    </td>
                    <td data-label="Eliminar" class="delete-col">
                        <button class="remove-from-table-btn" data-uid="${uid}" title="Eliminar del pedido">🗑 Eliminar</button>
                    </td>
                `;

                // Botón explícito para agregar al pedido
                if (!isManual) {
                    const addBtn = tr.querySelector('.add-to-order-btn');
                    if (addBtn) {
                        addBtn.addEventListener('click', (event) => {
                            event.stopPropagation();
                            const pedidoInput = tr.querySelector('.pedido-input');
                            const stockInput = tr.querySelector('.stock-input');
                            const pedido = Number(pedidoInput?.value || 0);
                            const stock = Number(stockInput?.value || 0);
                            if (pedido === 0 && stock === 0) {
                                showToast('Ingresa una cantidad de Pedido o Stock antes de agregar.', 'error');
                                pedidoInput?.focus();
                                return;
                            }
                            updateOrder(uid, pedido, stock, product.category, product);
                            showToast(`"${product.producto}" agregado al pedido.`, 'success');
                        });
                    }
                }

                productItems.appendChild(tr);
            });
        }

        function updateOrder(uid, quantity, stock, category, productParam = null) {
            // Caso productos manuales, no permitir la modificación de datos profundos aquí
            if (uid.startsWith('MANUAL-')) {
                const order = currentOrders.find(o => o.uid === uid || o.sku === uid);
                if (order) { 
                    updateOrderSummary();
                }
                return;
            }

            // Buscar en la base si no pasamos el param
            let product = productParam;
            if (!product) {
                const allProducts = Object.values(products[currentLocation]).flat();
                product = allProducts.find(p => p.codigobarras === uid);
            }

            if (!product) {
                console.error(`Producto con UID ${uid} no encontrado.`);
                return;
            }

            let orderIndex = currentOrders.findIndex(o => o.uid === uid || (o.sku === product.sku && !o.uid));

            if (quantity > 0 || stock > 0) {
                const newOrder = { ...product, pedido: quantity, stock, category, location: currentLocation, uid: uid };
                if (orderIndex > -1) {
                    currentOrders[orderIndex] = newOrder;
                } else {
                    currentOrders.push(newOrder);
                }
            } else if (orderIndex > -1) {
                currentOrders.splice(orderIndex, 1);
            }
            updateOrderSummary();
            updateOrderBadge();
            saveOrdersLocally();

            // Actualizar clase has-order en la fila correspondiente usando UID sin re-renderizar
            const row = productItems.querySelector(`tr[data-uid="${uid}"]`);
            if (row) {
                if (quantity > 0 || stock > 0) {
                    row.classList.add('has-order');
                } else {
                    row.classList.remove('has-order');
                }
            }
        }

        function updateOrderSummary() {
            orderItems.innerHTML = ''; // Limpiar el contenedor del resumen
            if (currentOrders.length === 0) {
                orderItems.innerHTML = '<li>No hay productos en el pedido.</li>';
                return;
            }

            const groupedByLocationAndCategory = {};

            // Agrupar los pedidos por ubicación y categoría
            currentOrders.forEach(order => {
                const key = `${order.location || currentLocation} > ${order.category || 'Manual'}`;
                if (!groupedByLocationAndCategory[key]) {
                    groupedByLocationAndCategory[key] = [];
                }
                groupedByLocationAndCategory[key].push(order);
            });

            // Ordenar los grupos alfabéticamente por la clave (ej: "Fábrica > aseo")
            const sortedKeys = Object.keys(groupedByLocationAndCategory).sort();

            // Generar y añadir los elementos del DOM
            sortedKeys.forEach(key => {
                const groupContainer = document.createElement('div');
                groupContainer.className = 'order-group';

                const groupTitle = document.createElement('h4');
                groupTitle.textContent = key;
                groupContainer.appendChild(groupTitle);

                const productList = document.createElement('ul');
                // Ordenar productos dentro de cada grupo por nombre de producto
                const sortedProducts = groupedByLocationAndCategory[key].sort((a, b) => a.producto.localeCompare(b.producto));

                sortedProducts.forEach(order => {
                    const li = document.createElement('li');
                    const uid = order.uid || order.sku;
                    const isManual = uid.startsWith('MANUAL-');
                    li.dataset.uid = uid;
                    li.innerHTML = `
                        <span class="order-item-info">
                            <strong>${order.producto}</strong>
                            <span class="order-item-qty">Pedido: <b>${order.pedido || 0}</b> &nbsp;|&nbsp; Stock: <b>${order.stock || 0}</b></span>
                        </span>
                        <div class="order-item-actions">
                            ${!isManual ? `<button class="modify-order-item-btn" data-uid="${uid}" data-pedido="${order.pedido || 0}" data-stock="${order.stock || 0}" title="Modificar cantidades">✏️ Modificar</button>` : ''}
                            <button class="delete-order-item-button" data-uid="${uid}" title="Eliminar producto">🗑 Eliminar</button>
                        </div>
                    `;
                    productList.appendChild(li);
                });

                groupContainer.appendChild(productList);
                orderItems.appendChild(groupContainer);
            });
        }

        function removeOrder(uidToRemove) {
            currentOrders = currentOrders.filter(o => (o.uid || o.sku) !== uidToRemove);
            displayProducts();
            updateOrderSummary();
            updateOrderBadge();
            saveOrdersLocally();
        }

        // --- Funciones para el Modal de Agregar Producto ---
        function openAddProductModal() {
            addProductModal.classList.remove('hidden');
            newProductForm.reset();
        }

        function closeAddProductModal() {
            addProductModal.classList.add('hidden');
            newProductForm.reset();
        }

        function handleNewProductSubmit(event) {
            event.preventDefault();

            const productName = document.getElementById('new-product-name').value;
            const quantity = parseInt(document.getElementById('new-product-quantity').value, 10);

            if (!productName || !quantity || quantity < 1) {
                showToast("Por favor, completa un nombre y una cantidad válida.", "error");
                return;
            }

            let targetCategory = 'otros';

            const newProduct = {
                sku: `MANUAL-${Date.now()}`,
                codigobarras: '',
                producto: productName,
                marca: 'Manual',
                um: 'unid',
                category: targetCategory
            };

            if (!products[currentLocation][targetCategory]) {
                products[currentLocation][targetCategory] = [];
            }
            products[currentLocation][targetCategory].push(newProduct);

            // Crear el pedido para el producto manual
            const newOrder = { ...newProduct, pedido: quantity, stock: 0, location: currentLocation, uid: newProduct.sku };
            currentOrders.push(newOrder);

            updateOrderSummary();
            updateOrderBadge();
            saveOrdersLocally();
            selectCategory(targetCategory);
            closeAddProductModal();
        }

        // --- Funciones de exportación y confirmación ---
        async function confirmAndDownload() {
            try {
                if (typeof window.exportarExcel === 'function') {
                    await window.exportarExcel();
                } else {
                    generateExcelFallback();
                }

                // After exporting, remove the manual products from the main product list.
                const manualOrders = currentOrders.filter(order => order.sku.startsWith('MANUAL-'));
                manualOrders.forEach(manualOrder => {
                    const { category, sku, location } = manualOrder;
                    if (products[location] && products[location][category]) {
                        const productIndex = products[location][category].findIndex(p => p.sku === sku);
                        if (productIndex > -1) {
                            products[location][category].splice(productIndex, 1);
                        }
                    }
                });

                currentOrders = [];
                saveOrdersLocally();
                updateOrderSummary();
                updateOrderBadge(); // Reiniciamos el indicador (badge) visual
                showToast("Pedido Excel descargado correctamente.", "success");
                displayProducts();
                orderSummaryModal.classList.add('hidden');
            } catch (error) {
                console.error('Error al exportar Excel:', error);
                showToast("No se pudo exportar el archivo.", "error");
            }
        }

        function generateExcelFallback() {
            if (currentOrders.length === 0) {
                showToast("No hay pedidos para generar.", "error");
                return;
            }
            const wb = XLSX.utils.book_new();
            const ws_name = "Orden de Compra";
            const finalLocationName = locationNameInput.value;
            const ws_data = [["N°", "Categoria", "ID SKU", "Descripción", "UM", "Cant.", "Stock"]];

            currentOrders.forEach((order, index) => {
                const skuDisplay = order.sku.startsWith('MANUAL-') ? 'Sin informacion' : order.sku;
                ws_data.push([index + 1, order.category, skuDisplay, order.producto, order.um || '', order.pedido || 0, order.stock || 0]);
            });

            const ws = XLSX.utils.aoa_to_sheet(ws_data);
            XLSX.utils.book_append_sheet(wb, ws, ws_name);
            XLSX.writeFile(wb, `orden_de_compra_${finalLocationName.replace(/ /g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`);
        }

        // --- MODAL DE CONFIRMACIÓN DE INGRESO ---
        const confirmEntryModal    = document.getElementById('confirm-entry-modal');
        const confirmEntryTitle    = document.getElementById('confirm-entry-title');
        const confirmEntryMessage  = document.getElementById('confirm-entry-message');
        const confirmEntryIcon     = document.getElementById('confirm-entry-icon');
        const cancelEntryButton    = document.getElementById('cancel-entry-button');
        const confirmEntryButton   = document.getElementById('confirm-entry-button');

        let pendingLocation = '';

        const locationMeta = {
            'Tienda':  { icon: '🏪', color: '#E91E63' },
            'Cocina':  { icon: '🍳', color: '#FF7043' },
            'Fábrica': { icon: '🏭', color: '#5C6BC0' },
        };

        document.querySelectorAll('.location-button').forEach(button => {
            button.addEventListener('click', () => {
                const loc = button.dataset.location;
                const meta = locationMeta[loc] || { icon: '📍', color: 'var(--primary-color)' };
                pendingLocation = loc;

                // Personalizar el modal
                if (confirmEntryIcon)    confirmEntryIcon.textContent = meta.icon;
                if (confirmEntryTitle)   confirmEntryTitle.textContent = `¿Ingresar a ${loc}?`;
                if (confirmEntryMessage) confirmEntryMessage.textContent = `Estás a punto de gestionar el pedido del área de ${loc}. ¿Deseas continuar?`;
                if (confirmEntryButton)  confirmEntryButton.style.background = `linear-gradient(135deg, ${meta.color}, ${meta.color}cc)`;

                confirmEntryModal?.classList.remove('hidden');
            });
        });

        confirmEntryButton?.addEventListener('click', () => {
            confirmEntryModal?.classList.add('hidden');
            if (pendingLocation) showOrderScreen(pendingLocation);
            pendingLocation = '';
        });

        cancelEntryButton?.addEventListener('click', () => {
            confirmEntryModal?.classList.add('hidden');
            pendingLocation = '';
        });

        confirmEntryModal?.addEventListener('click', (e) => {
            if (e.target === confirmEntryModal) {
                confirmEntryModal.classList.add('hidden');
                pendingLocation = '';
            }
        });

        // --- CARPETA CLICKEABLE: popover de categorías ---
        const folderIconBtn    = document.getElementById('folder-icon-btn');
        const categoryPopover  = document.getElementById('category-popover');

        folderIconBtn?.addEventListener('click', (e) => {
            e.stopPropagation();

            // Construir botones de categoría dinámicamente según el local actual
            const locationCategories = Object.keys(products[currentLocation] || {});
            categoryPopover.innerHTML = '';

            locationCategories.forEach(cat => {
                const btn = document.createElement('button');
                btn.className = 'popover-category-btn';
                btn.innerHTML = `<span class="popover-cat-dot" style="background:${getCategoryColor(cat)}"></span>${cat.charAt(0).toUpperCase() + cat.slice(1)}`;
                btn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    categoryPopover.classList.add('hidden');
                    if (folderIconBtn) folderIconBtn.textContent = '\uD83D\uDCC2';
                    selectCategory(cat);
                });
                categoryPopover.appendChild(btn);
            });

            const isOpen = !categoryPopover.classList.contains('hidden');
            categoryPopover.classList.toggle('hidden');
            folderIconBtn.textContent = isOpen ? '\uD83D\uDCC2' : '\uD83D\uDCC1';
        });

        // Cerrar el popover al hacer clic fuera
        document.addEventListener('click', () => {
            if (!categoryPopover?.classList.contains('hidden')) {
                categoryPopover.classList.add('hidden');
                if (folderIconBtn) folderIconBtn.textContent = '\uD83D\uDCC2';
            }
        });

        // El listener de "Cambiar Local" se define más abajo con modal de confirmación
        searchInput.addEventListener('input', displayProducts);
        categorySelect.addEventListener('change', (e) => selectCategory(e.target.value));
        addCustomProductButton.addEventListener('click', openAddProductModal);

        newProductForm.addEventListener('submit', handleNewProductSubmit);
        closeAddProductButton.addEventListener('click', closeAddProductModal);
        cancelAddProductButton.addEventListener('click', closeAddProductModal);

        // Botón ✕ para limpiar inputs de Pedido y Stock
        // Botón 🗑 para eliminar directamente desde la tabla
        productItems.addEventListener('click', (e) => {
            // Eliminar desde la tabla de productos
            if (e.target.classList.contains('remove-from-table-btn')) {
                const uid = e.target.dataset.uid;
                if (uid) {
                    removeOrder(uid);
                    showToast('Producto eliminado del pedido.', 'info');
                }
                return;
            }

            if (!e.target.classList.contains('clear-btn')) return;
            const row = e.target.closest('tr');
            if (!row || !row.dataset.uid) return;
            const target = e.target.dataset.target;
            const input = row.querySelector(target === 'pedido' ? '.pedido-input' : '.stock-input');
            if (input) {
                input.value = '';
                const pedidoInput = row.querySelector('.pedido-input');
                const stockInput = row.querySelector('.stock-input');
                const uid = row.dataset.uid;
                const category = Array.from(row.children).find(c => c.dataset.label === 'Categoría')?.textContent || currentCategory;
                updateOrder(uid, parseInt(pedidoInput?.value) || 0, parseInt(stockInput?.value) || 0, category);
            }
        });

        viewOrderButton.addEventListener('click', () => orderSummaryModal.classList.remove('hidden'));
        closeSummaryButton.addEventListener('click', () => orderSummaryModal.classList.add('hidden'));
        confirmOrderButton.addEventListener('click', confirmAndDownload);

        // --- CONFIRMACIÓN CAMBIO DE LOCAL ---
        const confirmLocationModal = document.getElementById('confirm-location-modal');
        const cancelLocationChange = document.getElementById('cancel-location-change');
        const confirmLocationChange = document.getElementById('confirm-location-change');

        backToLocationSelectionButton.addEventListener('click', () => {
            // Solo mostrar aviso si hay productos en el pedido
            if (currentOrders.length > 0) {
                confirmLocationModal.classList.remove('hidden');
            } else {
                showLocationSelectionScreen();
            }
        });

        cancelLocationChange?.addEventListener('click', () => {
            confirmLocationModal.classList.add('hidden');
        });

        confirmLocationChange?.addEventListener('click', () => {
            confirmLocationModal.classList.add('hidden');
            showLocationSelectionScreen();
        });

        // Cerrar tocando el fondo oscuro
        confirmLocationModal?.addEventListener('click', (e) => {
            if (e.target === confirmLocationModal) confirmLocationModal.classList.add('hidden');
        });

        // El registro del pedido ahora es MANUAL mediante el botón "✔ Agregar".
        // Se mantiene solo la actualización visual del resumen al limpiar inputs.
        productItems.addEventListener('input', (e) => {
            const row = e.target.closest('tr');
            if (!row || !row.dataset.uid) return;
            // Solo refrescar el badge visual si el input queda en 0 (el usuario borró)
            const uid = row.dataset.uid;
            const pedido = parseInt(row.querySelector('.pedido-input')?.value) || 0;
            const stock = parseInt(row.querySelector('.stock-input')?.value) || 0;
            if (pedido === 0 && stock === 0) {
                const category = Array.from(row.children).find(c => c.dataset.label === 'Categoría')?.textContent || currentCategory;
                updateOrder(uid, 0, 0, category);
            }
        });

        orderItems.addEventListener('click', (e) => {
            // --- Eliminar ---
            if (e.target.classList.contains('delete-order-item-button')) {
                removeOrder(e.target.dataset.uid);
                return;
            }

            // --- Abrir formulario de edición inline ---
            if (e.target.classList.contains('modify-order-item-btn')) {
                const li = e.target.closest('li');
                const uid = e.target.dataset.uid;
                const currentPedido = e.target.dataset.pedido || 0;
                const currentStock = e.target.dataset.stock || 0;
                const productName = li.querySelector('.order-item-info strong')?.textContent || '';

                li.classList.add('editing');
                li.innerHTML = `
                    <div class="order-item-edit">
                        <span class="order-item-edit-name">✏️ ${productName}</span>
                        <div class="order-item-edit-inputs">
                            <label>Pedido
                                <input type="number" class="edit-pedido-input" min="0" value="${currentPedido}">
                            </label>
                            <label>Stock
                                <input type="number" class="edit-stock-input" min="0" value="${currentStock}">
                            </label>
                        </div>
                        <div class="order-item-edit-buttons">
                            <button class="save-order-edit-btn" data-uid="${uid}">💾 Guardar</button>
                            <button class="cancel-order-edit-btn">✕ Cancelar</button>
                        </div>
                    </div>
                `;
                // Enfocar el input de pedido automáticamente
                li.querySelector('.edit-pedido-input')?.focus();
                return;
            }

            // --- Guardar cambios de edición ---
            if (e.target.classList.contains('save-order-edit-btn')) {
                const li = e.target.closest('li');
                const uid = e.target.dataset.uid;
                const newPedido = parseInt(li.querySelector('.edit-pedido-input')?.value) || 0;
                const newStock = parseInt(li.querySelector('.edit-stock-input')?.value) || 0;

                if (newPedido === 0 && newStock === 0) {
                    showToast('Ingresa al menos una cantidad antes de guardar.', 'error');
                    li.querySelector('.edit-pedido-input')?.focus();
                    return;
                }

                const order = currentOrders.find(o => (o.uid || o.sku) === uid);
                if (order) {
                    updateOrder(uid, newPedido, newStock, order.category, order);
                    showToast(`«${order.producto}» actualizado correctamente.`, 'success');
                    updateOrderSummary();
                }
                return;
            }

            // --- Cancelar edición ---
            if (e.target.classList.contains('cancel-order-edit-btn')) {
                updateOrderSummary();
            }
        });

        window.getAppState = function () {
            return {
                currentOrders: currentOrders,
                locationName: locationNameInput.value,
                orderDate: orderDateInput.value
            };
        }

        // --- INICIALIZACIÓN ---
        showLocationSelectionScreen();
        console.log('Aplicación inicializada correctamente');

    } catch (error) {
        console.error('Error crítico al inicializar la aplicación:', error);
        showToast("Ocurrió un error inicializando.", "error");
    }
});
