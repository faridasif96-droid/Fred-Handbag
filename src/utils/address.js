// Address fields and rules shared by Account (saved addresses) and guest checkout.

// Country comes before the address lines: it decides whether a state is asked for and how
export const ADDRESS_FIELDS = [
  ['name', 'Recipient name', 'name'],
  ['country', 'Country', 'country-name'],
  ['address', 'Street address', 'address-line1'],
  ['address2', 'Apt / suite (optional)', 'address-line2'],
  ['city', 'City', 'address-level2'],
  ['region', 'State / province', 'address-level1'],
  ['postcode', 'ZIP / postcode', 'postal-code'],
];

// US states (and DC), offered as a list so the state can't be mistyped
export const US_STATES = Object.entries({
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware',
  DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
  KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
  NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
  PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
  VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
}).sort((a, b) => a[1].localeCompare(b[1]));

export const REQUIRED = { name: 'recipient name', country: 'country', address: 'street address', city: 'city', region: 'state', postcode: 'ZIP / postcode' };
/** Countries whose addresses need a state or province */
export const NEEDS_REGION = { 'United States': 'state', Canada: 'province', Australia: 'state or territory' };
