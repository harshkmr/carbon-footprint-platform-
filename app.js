import { calculateEmissions, getUserLevel, getRecommendations } from './carbonLogic.js';

document.addEventListener('DOMContentLoaded', () => {
    // Initialize icons
    lucide.createIcons();

    // Navigation
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.view-section');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active classes
            navBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            sections.forEach(s => s.classList.add('hidden'));

            // Add active to clicked
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            targetSection.classList.remove('hidden');
            targetSection.classList.add('active');
        });
    });

    // Form Handling
    const calcForm = document.getElementById('calc-form');
    calcForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const data = {
            transport: parseFloat(document.getElementById('input-transport').value),
            energy: parseFloat(document.getElementById('input-energy').value),
            diet: document.getElementById('input-diet').value,
            flights: parseFloat(document.getElementById('input-flights').value)
        };

        const emissions = calculateEmissions(data);
        
        // Save to local storage
        localStorage.setItem('ecoTrackData', JSON.stringify({
            inputs: data,
            emissions: emissions
        }));

        updateDashboard(emissions);
        
        // Switch to dashboard
        document.querySelector('[data-target="dashboard"]').click();
    });

    // Load data from Local Storage
    function loadData() {
        const stored = localStorage.getItem('ecoTrackData');
        if (stored) {
            const parsed = JSON.parse(stored);
            updateDashboard(parsed.emissions);
            
            // Populate form
            document.getElementById('input-transport').value = parsed.inputs.transport;
            document.getElementById('input-energy').value = parsed.inputs.energy;
            document.getElementById('input-diet').value = parsed.inputs.diet;
            document.getElementById('input-flights').value = parsed.inputs.flights;
        } else {
            // Default placeholder values for visual impact
            updateDashboard({
                transport: 2000,
                energy: 1500,
                diet: 2500,
                flights: 1000,
                total: 7000
            });
        }
    }

    function updateDashboard(emissions) {
        // Update Total
        document.getElementById('total-footprint-display').innerHTML = 
            `${emissions.total.toLocaleString()} <span class="unit">kg CO₂e/yr</span>`;

        // Update Level
        const levelData = getUserLevel(emissions.total);
        const levelDisplay = document.getElementById('user-level-display');
        levelDisplay.textContent = levelData.level;
        levelDisplay.style.color = levelData.color;

        // Update Chart
        renderChart(emissions);

        // Update Actions
        renderActions(emissions);
    }

    function renderChart(emissions) {
        const chartContainer = document.getElementById('emissions-chart');
        chartContainer.innerHTML = ''; // Clear existing

        const maxVal = Math.max(emissions.transport, emissions.energy, emissions.diet, emissions.flights);
        
        const categories = [
            { label: 'Transport', val: emissions.transport, color: '#3b82f6' },
            { label: 'Energy', val: emissions.energy, color: '#f59e0b' },
            { label: 'Diet', val: emissions.diet, color: '#10b981' },
            { label: 'Flights', val: emissions.flights, color: '#8b5cf6' }
        ];

        categories.forEach(cat => {
            const percentage = maxVal > 0 ? (cat.val / maxVal) * 100 : 0;
            
            const row = document.createElement('div');
            row.className = 'bar-row';
            row.innerHTML = `
                <div class="bar-label">${cat.label}</div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: 0%; background: ${cat.color}"></div>
                </div>
                <div class="bar-value">${cat.val.toLocaleString()} kg</div>
            `;
            chartContainer.appendChild(row);

            // Animate
            setTimeout(() => {
                row.querySelector('.bar-fill').style.width = `${percentage}%`;
            }, 100);
        });
    }

    function renderActions(emissions) {
        const actionList = document.getElementById('action-list');
        actionList.innerHTML = '';
        
        const actions = getRecommendations(emissions);
        
        // Load checked actions
        const checkedActions = JSON.parse(localStorage.getItem('ecoTrackCheckedActions') || '[]');

        actions.forEach(act => {
            const isChecked = checkedActions.includes(act.id);
            
            const div = document.createElement('div');
            div.className = `action-item ${isChecked ? 'done' : ''}`;
            
            div.innerHTML = `
                <div class="action-checkbox ${isChecked ? 'checked' : ''}" data-id="${act.id}"></div>
                <div class="action-content">
                    <h3>${act.title}</h3>
                    <p>${act.desc}</p>
                </div>
                <div class="action-impact">${act.impact}</div>
            `;
            actionList.appendChild(div);
        });

        // Add checkbox listeners
        document.querySelectorAll('.action-checkbox').forEach(box => {
            box.addEventListener('click', (e) => {
                const id = box.getAttribute('data-id');
                const checked = JSON.parse(localStorage.getItem('ecoTrackCheckedActions') || '[]');
                
                if (box.classList.contains('checked')) {
                    box.classList.remove('checked');
                    box.parentElement.classList.remove('done');
                    const index = checked.indexOf(id);
                    if (index > -1) checked.splice(index, 1);
                } else {
                    box.classList.add('checked');
                    box.parentElement.classList.add('done');
                    checked.push(id);
                }
                
                localStorage.setItem('ecoTrackCheckedActions', JSON.stringify(checked));
            });
        });
    }

    // Init
    loadData();
});
