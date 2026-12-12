export const seedCoords = {
  "RI-1024": [13.0067, 80.257],  // Adyar
  "RI-1025": [13.0418, 80.2341], // T. Nagar
  "RI-1026": [12.9815, 80.218],  // Velachery
  "RI-1027": [13.0067, 80.2206], // Guindy
  "RI-1028": [13.085, 80.2101],  // Anna Nagar
  "RI-1029": [12.9249, 80.1],    // Tambaram
};

export const CHENNAI_CENTER = [13.0, 80.2];

// Use real GPS from the form if it exists, otherwise the demo position
export const coordsFor = (c) => {
  const lat = parseFloat(c.latitude);
  const lng = parseFloat(c.longitude);
  if (!Number.isNaN(lat) && !Number.isNaN(lng)) return [lat, lng];
  return seedCoords[c.id] || null;
};