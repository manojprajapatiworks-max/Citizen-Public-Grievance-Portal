export const DEPARTMENTS = [
  { id: 'police', name: 'Police Department', description: 'Law enforcement and public safety grievances' },
  { id: 'municipal', name: 'Municipal Corporation', description: 'City maintenance, sanitation, and local services' },
  { id: 'transport', name: 'Road & Transport', description: 'Infrastructure, public transport, and vehicle issues' },
  { id: 'water', name: 'Water Supply Department', description: 'Clean drinking water and supply issues' },
  { id: 'electricity', name: 'Electricity Department', description: 'Power cuts, billing, and supply issues' },
  { id: 'health', name: 'Health Department', description: 'Public health, hospitals, and hygiene' },
  { id: 'education', name: 'Education Department', description: 'Schools, colleges, and educational resources' },
  { id: 'sanitation', name: 'Sanitation Department', description: 'Waste management and sewage' },
  { id: 'cyber', name: 'Cyber Crime', description: 'Online fraud and digital security' },
];

export const CATEGORIES = {
  police: ['Theft', 'Assault', 'Missing Person', 'Cyber Harassment', 'Other'],
  municipal: ['Potholes', 'Street Lighting', 'Garbage Collection', 'Illegal Construction', 'Encroachment'],
  water: ['Leaking Pipe', 'No Water Supply', 'Contaminated Water', 'Billing Issue'],
  electricity: ['Power Outage', 'Wrong Bill', 'Voltage Fluctuations', 'Meter Issue'],
  health: ['Hospital Hygiene', 'Medicine Shortage', 'Doctor Availability', 'Emergency Care Availability'],
  transport: ['Bus Route Issues', 'Road Blockage', 'Traffic Signal Failure', 'Overcharging'],
  education: ['Admission Issues', 'Infrastructure Service', 'Scholarship Delay', 'Teacher Conduct'],
  sanitation: ['Open Sewage', 'Drainage Blockage', 'Community Toilet Issue'],
  cyber: ['Phishing', 'Social Media Identity Theft', 'Online Banking Fraud'],
};
