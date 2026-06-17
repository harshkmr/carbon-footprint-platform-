import { calculateEmissions, getUserLevel, getRecommendations } from '../carbonLogic.js';

/**
 * Super simple Vanilla JS testing framework
 */
const results = document.getElementById('test-results');
let passedCount = 0;
let totalCount = 0;

function assertEqual(actual, expected, testName) {
    totalCount++;
    const passed = actual === expected;
    if (passed) passedCount++;
    
    const div = document.createElement('div');
    div.className = passed ? 'pass' : 'fail';
    div.textContent = `[${passed ? 'PASS' : 'FAIL'}] ${testName}`;
    if (!passed) {
        const details = document.createElement('div');
        details.className = 'details';
        details.textContent = `Expected: ${expected}, but got: ${actual}`;
        div.appendChild(details);
    }
    results.appendChild(div);
}

function runTests() {
    console.log("Running carbonLogic tests...");

    // Test calculateEmissions
    const data1 = { transport: 100, energy: 200, diet: 'vegan', flights: 1 };
    const emissions1 = calculateEmissions(data1);
    
    // Transport: 100 * 52 * 0.4 = 2080
    assertEqual(emissions1.transport, 2080, "calculateEmissions - transport");
    
    // Energy: 200 * 12 * 0.38 = 912
    assertEqual(emissions1.energy, 912, "calculateEmissions - energy");
    
    // Flights: 1 * 500 = 500
    assertEqual(emissions1.flights, 500, "calculateEmissions - flights");
    
    // Diet: vegan = 1500
    assertEqual(emissions1.diet, 1500, "calculateEmissions - diet");
    
    // Total = 2080 + 912 + 500 + 1500 = 4992
    assertEqual(emissions1.total, 4992, "calculateEmissions - total");

    // Test getUserLevel
    const level1 = getUserLevel(2500);
    assertEqual(level1.level, 'Eco Warrior', "getUserLevel - Eco Warrior (<3000)");

    const level2 = getUserLevel(4500);
    assertEqual(level2.level, 'Conscious Citizen', "getUserLevel - Conscious Citizen (<5000)");

    const level3 = getUserLevel(7500);
    assertEqual(level3.level, 'Average Emitter', "getUserLevel - Average Emitter (<8000)");

    const level4 = getUserLevel(9000);
    assertEqual(level4.level, 'High Impact', "getUserLevel - High Impact (>=8000)");

    // Test getRecommendations
    const recs1 = getRecommendations({ transport: 2500, energy: 1000, diet: 1500, flights: 0 });
    // Should trigger transport + default
    assertEqual(recs1.length, 2, "getRecommendations - returns correct number of recommendations (transport > 2000)");
    assertEqual(recs1[0].id, 'carpool', "getRecommendations - triggers carpool");

    const recs2 = getRecommendations({ transport: 1000, energy: 2000, diet: 3000, flights: 2 });
    // Should trigger energy (2) + diet (1) + flights (1) + default (1) = 5
    assertEqual(recs2.length, 5, "getRecommendations - returns correct number of recommendations (all triggers)");

    // Summary
    const summary = document.createElement('h3');
    summary.textContent = `Tests Completed: ${passedCount} / ${totalCount} Passed`;
    summary.style.color = passedCount === totalCount ? '#10b981' : '#ef4444';
    document.getElementById('summary').appendChild(summary);
}

runTests();
