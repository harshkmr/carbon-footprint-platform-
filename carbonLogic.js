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

export function getUserLevel(totalEmissions) {
    if (totalEmissions < 3000) return { level: 'Eco Warrior', color: '#10b981' };
    if (totalEmissions < 5000) return { level: 'Conscious Citizen', color: '#3b82f6' };
    if (totalEmissions < 8000) return { level: 'Average Emitter', color: '#f59e0b' };
    return { level: 'High Impact', color: '#ef4444' };
}

export function getRecommendations(emissions) {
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
