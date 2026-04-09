// Distance calculation test
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Test destinations from Delhi
const delhi = { lat: 28.6139, lng: 77.2090 };
const destinations = [
  { lat: 26.9124, lng: 70.9127, name: 'Jaisalmer Fort' },
  { lat: 26.9855, lng: 75.8513, name: 'Amber Fort (Jaipur)' },
  { lat: 24.5714, lng: 73.6791, name: 'Lake Pichola (Udaipur)' }
];

console.log('📍 DISTANCE TEST FROM DELHI:');
console.log('=====================================');
destinations.forEach(d => {
  const dist = calculateDistance(delhi.lat, delhi.lng, d.lat, d.lng);
  
  // Budget calculation
  const budgetRate = 2;
  const standardRate = 10;
  const luxuryRate = 35;
  
  const budgetTravel = 200 + Math.round(dist * budgetRate);
  const standardTravel = 1200 + Math.round(dist * standardRate);
  const luxuryTravel = 4500 + Math.round(dist * luxuryRate);
  
  console.log('\n' + d.name + ':');
  console.log('  Distance: ' + dist.toFixed(1) + ' km');
  console.log('  Budget Travel Cost:    ₹' + budgetTravel + ' (₹200 + ' + dist.toFixed(0) + 'km × ₹2/km)');
  console.log('  Standard Travel Cost:  ₹' + standardTravel + ' (₹1200 + ' + dist.toFixed(0) + 'km × ₹10/km)');
  console.log('  Luxury Travel Cost:    ₹' + luxuryTravel + ' (₹4500 + ' + dist.toFixed(0) + 'km × ₹35/km)');
  
  console.log('  =======  TOTAL DAILY BUDGET  =======');
  const budgetTotal = 1200 + 600 + budgetTravel;
  const standardTotal = 4500 + 1800 + standardTravel;
  const luxuryTotal = 18000 + 5500 + luxuryTravel;
  
  console.log('  Budget:   ₹' + budgetTotal + ' (Stay ₹1200 + Food ₹600 + Travel ₹' + budgetTravel + ')');
  console.log('  Standard: ₹' + standardTotal + ' (Stay ₹4500 + Food ₹1800 + Travel ₹' + standardTravel + ')');
  console.log('  Luxury:   ₹' + luxuryTotal + ' (Stay ₹18000 + Food ₹5500 + Travel ₹' + luxuryTravel + ')');
});

console.log('\n\n📊 SUMMARY TABLE:');
console.log('Place'.padEnd(25) + 'Distance'.padEnd(15) + 'Budget'.padEnd(15) + 'Standard'.padEnd(15) + 'Luxury');
console.log('-'.repeat(85));

destinations.forEach(d => {
  const dist = calculateDistance(delhi.lat, delhi.lng, d.lat, d.lng);
  const budgetTravel = 200 + Math.round(dist * 2);
  const standardTravel = 1200 + Math.round(dist * 10);
  const luxuryTravel = 4500 + Math.round(dist * 35);
  
  const budgetTotal = 1200 + 600 + budgetTravel;
  const standardTotal = 4500 + 1800 + standardTravel;
  const luxuryTotal = 18000 + 5500 + luxuryTravel;
  
  console.log(
    d.name.padEnd(25) +
    (dist.toFixed(1) + 'km').padEnd(15) +
    ('₹' + budgetTotal).padEnd(15) +
    ('₹' + standardTotal).padEnd(15) +
    ('₹' + luxuryTotal)
  );
});
