"use strict";

import { calculateEmissions, getUserLevel, getRecommendations } from './carbonLogic.js';

document.addEventListener('DOMContentLoaded', () => {
    // Initialize icons safely
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Navigation logic with ARIA updates
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.view-section');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active classes and reset ARIA
            navBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            sections.forEach(s => {
                s.classList.remove('active');
                s.classList.add('hidden');
            });

            // Set active to clicked
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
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
            transport: parseFloat(document.getElementById('input-transport').value) || 0,
            energy: parseFloat(document.getElementById('input-energy').value) || 0,
            diet: document.getElementById('input-diet').value,
            flights: parseFloat(document.getElementById('input-flights').value) || 0
        };

        const emissions = calculateEmissions(data);
        const timestamp = new Date().toISOString();
        const currentEntry = { timestamp, inputs: data, emissions };

        // Save to local storage history
        let history = [];
        const storedHistory = localStorage.getItem('ecoTrackHistory');
        if (storedHistory) {
            try {
                history = JSON.parse(storedHistory);
            } catch (e) {
                console.error('Failed to parse history', e);
            }
        }
        
        history.push(currentEntry);
        localStorage.setItem('ecoTrackHistory', JSON.stringify(history));

        updateDashboard(currentEntry, history);
        
        // Switch to dashboard
        document.getElementById('tab-dashboard').click();
    });

    /**
     * Loads the latest data from history.
     */
    function loadData() {
        const storedHistory = localStorage.getItem('ecoTrackHistory');
        if (storedHistory) {
            try {
                const history = JSON.parse(storedHistory);
                if (history.length > 0) {
                    const latest = history[history.length - 1];
                    updateDashboard(latest, history);
                    
                    // Populate form
                    document.getElementById('input-transport').value = latest.inputs.transport;
                    document.getElementById('input-energy').value = latest.inputs.energy;
                    document.getElementById('input-diet').value = latest.inputs.diet;
                    document.getElementById('input-flights').value = latest.inputs.flights;
                    return;
                }
            } catch(e) {
                console.error("Error loading data", e);
            }
        }
        
        // Default placeholder values for visual impact if no data
        const defaultEmissions = {
            transport: 2000,
            energy: 1500,
            diet: 2500,
            flights: 1000,
            total: 7000
        };
        updateDashboard({ emissions: defaultEmissions, inputs: {} }, []);
    }

    /**
     * Updates the UI dashboard elements
     * @param {Object} currentEntry - The current calculation entry
     * @param {Array} history - Array of previous calculation entries
     */
    function updateDashboard(currentEntry, history) {
        const emissions = currentEntry.emissions;

        // Update Total Safely
        const totalDisplay = document.getElementById('total-footprint-display');
        totalDisplay.textContent = ''; // clear
        totalDisplay.appendChild(document.createTextNode(emissions.total.toLocaleString() + ' '));
        const unitSpan = document.createElement('span');
        unitSpan.className = 'unit';
        unitSpan.textContent = 'kg CO₂e/yr';
        totalDisplay.appendChild(unitSpan);

        // Update Level Safely
        const levelData = getUserLevel(emissions.total);
        const levelDisplay = document.getElementById('user-level-display');
        levelDisplay.textContent = levelData.level;
        levelDisplay.style.color = levelData.color;

        // Update Insight
        updateInsightPanel(history);

        // Update Chart
        renderChart(emissions);

        // Update Actions
        renderActions(emissions);
    }

    /**
     * Updates the problem statement insight panel comparing history.
     * @param {Array} history - Full calculation history
     */
    function updateInsightPanel(history) {
        const insightContainer = document.getElementById('insight-container');
        const insightMessage = document.getElementById('insight-message');

        if (history.length > 1) {
            const current = history[history.length - 1].emissions.total;
            const previous = history[history.length - 2].emissions.total;
            
            insightContainer.classList.remove('hidden');
            if (current < previous) {
                const diff = previous - current;
                insightMessage.textContent = `Great job! Your footprint decreased by ${diff.toLocaleString()} kg compared to your last calculation!`;
                insightContainer.style.borderColor = 'rgba(16, 185, 129, 0.4)';
                insightMessage.style.color = 'var(--accent-primary)';
            } else if (current > previous) {
                const diff = current - previous;
                insightMessage.textContent = `Heads up! Your footprint increased by ${diff.toLocaleString()} kg since last time. Check your Action Plan.`;
                insightContainer.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                insightMessage.style.color = 'var(--danger)';
            } else {
                insightMessage.textContent = `You maintained your footprint perfectly since last time!`;
                insightContainer.style.borderColor = 'rgba(59, 130, 246, 0.4)';
                insightMessage.style.color = 'var(--info)';
            }
        } else {
            insightContainer.classList.add('hidden');
        }
    }

    /**
     * Renders the bar chart securely using DOM API
     * @param {Object} emissions - The calculated emissions
     */
    function renderChart(emissions) {
        const chartContainer = document.getElementById('emissions-chart');
        chartContainer.textContent = ''; // Clear securely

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
            
            const labelDiv = document.createElement('div');
            labelDiv.className = 'bar-label';
            labelDiv.textContent = cat.label;
            
            const trackDiv = document.createElement('div');
            trackDiv.className = 'bar-track';
            
            const fillDiv = document.createElement('div');
            fillDiv.className = 'bar-fill';
            fillDiv.style.width = '0%';
            fillDiv.style.backgroundColor = cat.color;
            
            const valueDiv = document.createElement('div');
            valueDiv.className = 'bar-value';
            valueDiv.textContent = cat.val.toLocaleString() + ' kg';
            
            trackDiv.appendChild(fillDiv);
            row.appendChild(labelDiv);
            row.appendChild(trackDiv);
            row.appendChild(valueDiv);
            
            chartContainer.appendChild(row);

            // Animate using requestAnimationFrame for better performance
            requestAnimationFrame(() => {
                setTimeout(() => {
                    fillDiv.style.width = percentage + '%';
                }, 50);
            });
        });
    }

    /**
     * Renders the action list securely using DOM API
     * @param {Object} emissions - The calculated emissions
     */
    function renderActions(emissions) {
        const actionList = document.getElementById('action-list');
        actionList.textContent = ''; // Clear securely
        
        const actions = getRecommendations(emissions);
        let checkedActions = [];
        try {
            checkedActions = JSON.parse(localStorage.getItem('ecoTrackCheckedActions') || '[]');
        } catch (e) {
            console.error('Failed to load checked actions', e);
        }

        actions.forEach(act => {
            const isChecked = checkedActions.includes(act.id);
            
            const div = document.createElement('div');
            div.className = 'action-item';
            if (isChecked) div.classList.add('done');
            
            const checkbox = document.createElement('div');
            checkbox.className = 'action-checkbox';
            if (isChecked) checkbox.classList.add('checked');
            checkbox.setAttribute('data-id', act.id);
            checkbox.setAttribute('role', 'checkbox');
            checkbox.setAttribute('aria-checked', isChecked ? 'true' : 'false');
            checkbox.tabIndex = 0; // Keyboard accessible
            
            const content = document.createElement('div');
            content.className = 'action-content';
            
            const title = document.createElement('h3');
            title.textContent = act.title;
            
            const desc = document.createElement('p');
            desc.textContent = act.desc;
            
            content.appendChild(title);
            content.appendChild(desc);
            
            const impact = document.createElement('div');
            impact.className = 'action-impact';
            impact.textContent = act.impact;
            
            div.appendChild(checkbox);
            div.appendChild(content);
            div.appendChild(impact);
            
            actionList.appendChild(div);

            // Click listener for checking/unchecking
            const toggleCheckbox = () => {
                const id = checkbox.getAttribute('data-id');
                let currentChecked = [];
                try {
                    currentChecked = JSON.parse(localStorage.getItem('ecoTrackCheckedActions') || '[]');
                } catch (e) {
                    currentChecked = [];
                }
                
                if (checkbox.classList.contains('checked')) {
                    checkbox.classList.remove('checked');
                    checkbox.setAttribute('aria-checked', 'false');
                    div.classList.remove('done');
                    currentChecked = currentChecked.filter(item => item !== id);
                } else {
                    checkbox.classList.add('checked');
                    checkbox.setAttribute('aria-checked', 'true');
                    div.classList.add('done');
                    currentChecked.push(id);
                }
                
                localStorage.setItem('ecoTrackCheckedActions', JSON.stringify(currentChecked));
            };

            checkbox.addEventListener('click', toggleCheckbox);
            checkbox.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCheckbox();
                }
            });
        });
    }

    // Init
    loadData();
});
