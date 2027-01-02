// Times are seconds after midnight. `face` feeds the portrait in art.js. `icon` is what bursts out when you make it.
{
const h = (a, b) => a * 3600 + b * 60;
self.SCENARIOS = {
  nyc: { name: 'New York', home: [-73.987, 40.742], bounds: [[-74.27, 40.5], [-73.69, 40.94]], pass: 35, list: [
    { id: 'date', icon: 'heart', c: '#e8486a', title: 'First date', level: 1, start: h(18, 36), due: h(19, 20), from: [-73.9760, 40.7858], to: [-73.9815, 40.7262], face: { skin: '#c98a62', hair: '#2b1a16', style: 'bob' } },
    { id: 'show', icon: 'star', c: '#7a4fc9', title: 'Show time', level: 1, start: h(18, 50), due: h(19, 46), from: [-73.9776, 40.6722], to: [-73.9862, 40.7590], face: { skin: '#eab68e', hair: '#a8501f', style: 'bun', specs: 1 } },
    { id: 'lga', icon: 'key', c: '#2b7de0', title: 'Just landed', level: 2, start: h(15, 36), due: h(17, 0), from: [-73.8740, 40.7740], to: [-73.9880, 40.7185], face: { skin: '#a86b45', hair: '#17110f', style: 'bun' } },
    { id: 'cat', icon: 'fish', c: '#d98314', title: 'Hungry cat', level: 2, start: h(17, 20), due: h(18, 8), from: [-74.0100, 40.7070], to: [-73.9235, 40.7620], face: { cat: 1, hair: '#4a4f57' } },
    { id: 'beach', icon: 'sunny', c: '#0f9d9a', title: 'Beach day', level: 2, start: h(16, 40), due: h(17, 50), from: [-73.9903, 40.7350], to: [-73.9797, 40.5755], face: { skin: '#8a5636', hair: '#f1e3c4', style: 'cap' } },
    { id: 'job', icon: 'case', c: '#8a5f36', title: 'Interview', level: 3, start: h(8, 9), due: h(8, 43), from: [-73.9448, 40.8085], to: [-73.9787, 40.7587], face: { skin: '#f0c5a0', hair: '#8b8f94', style: 'short', specs: 1 } },
    { id: 'fly', icon: 'plane', c: '#33566e', title: 'Catch a flight', level: 3, start: h(7, 40), due: h(8, 41), from: [-73.9570, 40.7180], to: [-73.8740, 40.7740], face: { skin: '#c98a62', hair: '#1d2f4a', style: 'cap', pilot: 1 } }] },
  sf: { name: 'San Francisco', home: [-122.418, 37.779], bounds: [[-122.59, 37.56], [-122.11, 37.94]], pass: 30, list: [
    { id: 'sfo', icon: 'key', c: '#2b7de0', title: 'Just landed', level: 1, start: h(16, 24), due: h(17, 16), from: [-122.3925, 37.6162], to: [-122.4340, 37.7690], face: { skin: '#eab68e', hair: '#a8501f', style: 'short', beard: 1 } },
    { id: 'crab', icon: 'fish', c: '#0f9d9a', title: 'Crab lunch', level: 1, start: h(12, 0), due: h(12, 38), from: [-122.4075, 37.7845], to: [-122.4155, 37.8080], face: { skin: '#a86b45', hair: '#17110f', style: 'bob', specs: 1 } },
    { id: 'north', icon: 'heart', c: '#e8486a', title: 'Dinner', level: 2, start: h(18, 30), due: h(19, 14), from: [-122.4210, 37.7600], to: [-122.4100, 37.8005], face: { skin: '#f2c9a6', hair: '#d9a441', style: 'bob' } },
    { id: 'game', icon: 'ball', c: '#e0662a', title: 'Ball game', level: 2, start: h(18, 0), due: h(18, 54), from: [-122.4760, 37.7640], to: [-122.3893, 37.7786], face: { skin: '#8a5636', hair: '#e0662a', style: 'cap' } },
    { id: 'surf', icon: 'sunny', c: '#d98314', title: 'Sunset', level: 2, start: h(15, 30), due: h(16, 32), from: [-122.4194, 37.7650], to: [-122.5090, 37.7600], face: { skin: '#f0c5a0', hair: '#e3bd62', style: 'bun' } },
    { id: 'gig', icon: 'star', c: '#7a4fc9', title: 'The gig', level: 3, start: h(19, 20), due: h(20, 14), from: [-122.4660, 37.7800], to: [-122.4210, 37.7555], face: { skin: '#c98a62', hair: '#2b1a16', style: 'short', beard: 1 } },
    { id: 'fly', icon: 'plane', c: '#33566e', title: 'Catch a flight', level: 3, start: h(7, 30), due: h(8, 42), from: [-122.4330, 37.7975], to: [-122.3925, 37.6162], face: { skin: '#a86b45', hair: '#1d2f4a', style: 'cap', pilot: 1 } }] }
};
}
