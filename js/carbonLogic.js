"use strict";

/**
 * @typedef {Object} UserData
 * @property {number} transport - Miles driven per week
 * @property {number} energy - Electricity (kWh per month)
 * @property {string} diet - Diet type ('meat-heavy', 'average', 'vegetarian', 'vegan')
 * @property {number} flights - Short haul flights per year
 */

/**
 * @typedef {Object} Emissions
 * @property {number} transport - Annual transport emissions in kg CO2e
 * @property {number} energy - Annual energy emissions in kg CO2e
 * @property {number} flights - Annual flight emissions in kg CO2e
 * @property {number} diet - Annual diet emissions in kg CO2e
 * @property {number} total - Total annual emissions in kg CO2e
 */

/**
 * Calculates annual carbon emissions based on user inputs.
 * @param {UserData} data - The user's input data
 * @returns {Emissions} The calculated emissions
 */
export function calculateEmissions(data) {
    // Basic constants (kg CO2e per unit)
    const CAR_EMISSIONS_PER_MILE = 0.4;
    const ELECTRICITY_EMISSIONS_PER_KWH = 0.38;
    const FLIGHT_EMISSIONS_PER_FLIGHT = 500; // avg short haul

    // Annualizing
    const transportEmissions = data.transport * 52 * CAR_EMISSIONS_PER_MILE;
    const energyEmissions = data.energy * 12 * ELECTRICITY_EMISSIONS_PER_KWH;
    const flightEmissions = data.flights * FLIGHT_EMISSIONS_PER_FLIGHT;
    
    // Diet emissions (kg CO2e per year)
    let dietEmissions = 0;
    switch(data.diet) {
        case 'meat-heavy': dietEmissions = 3300; break;
        case 'average': dietEmissions = 2500; break;
        case 'vegetarian': dietEmissions = 1700; break;
        case 'vegan': dietEmissions = 1500; break;
        default: dietEmissions = 2500;
    }

    const total = transportEmissions + energyEmissions + flightEmissions + dietEmissions;

    return {
        transport: Math.round(transportEmissions),
        energy: Math.round(energyEmissions),
        flights: Math.round(flightEmissions),
        diet: dietEmissions,
        total: Math.round(total)
    };
}

/**
 * @typedef {Object} UserLevel
 * @property {string} level - Text description of the user's level
 * @property {string} color - Hex color associated with the level
 */

/**
 * Determines the user's level based on total emissions.
 * @param {number} totalEmissions - Total annual emissions
 * @returns {UserLevel} The level object
 */
export function getUserLevel(totalEmissions) {
    if (totalEmissions < 3000) return { level: 'Eco Warrior', color: '#10b981' };
    if (totalEmissions < 5000) return { level: 'Conscious Citizen', color: '#3b82f6' };
    if (totalEmissions < 8000) return { level: 'Average Emitter', color: '#f59e0b' };
    return { level: 'High Impact', color: '#ef4444' };
}

/**
 * @typedef {Object} ActionItem
 * @property {string} id - Unique identifier
 * @property {string} title - Action title
 * @property {string} desc - Action description
 * @property {string} impact - Text display of impact
 * @property {number} impactVal - Numeric value of impact
 */

/**
 * Generates personalized recommendations based on the user's emissions profile.
 * @param {Emissions} emissions - The calculated emissions
 * @returns {ActionItem[]} Array of recommended actions
 */
export function getRecommendations(emissions) {
    /** @type {ActionItem[]} */
    const actions = [];
    
    if (emissions.transport > 2000) {
        actions.push({
            id: 'carpool',
            title: 'Carpool or use public transit',
            desc: 'Replace 2 car trips per week to save emissions.',
            impact: '-400 kg',
            impactVal: 400
        });
    }

    if (emissions.energy > 1500) {
        actions.push({
            id: 'led-lights',
            title: 'Switch to LED bulbs',
            desc: 'Replace all home lighting with energy-efficient LEDs.',
            impact: '-150 kg',
            impactVal: 150
        });
        actions.push({
            id: 'thermostat',
            title: 'Adjust your thermostat',
            desc: 'Lower by 2 degrees in winter, raise by 2 in summer.',
            impact: '-250 kg',
            impactVal: 250
        });
    }

    if (emissions.diet >= 2500) {
        actions.push({
            id: 'meatless',
            title: 'Meatless Mondays',
            desc: 'Adopt a plant-based diet one day a week.',
            impact: '-300 kg',
            impactVal: 300
        });
    }

    if (emissions.flights > 0) {
        actions.push({
            id: 'offset',
            title: 'Offset your flights',
            desc: 'Purchase verified carbon offsets for your travel.',
            impact: '-500 kg',
            impactVal: 500
        });
    }

    // Default action
    actions.push({
        id: 'recycle',
        title: 'Improve recycling habits',
        desc: 'Properly sort and recycle household waste.',
        impact: '-100 kg',
        impactVal: 100
    });

    return actions;
}
