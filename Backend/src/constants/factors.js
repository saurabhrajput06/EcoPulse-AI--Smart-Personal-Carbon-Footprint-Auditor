// Carbon Footprint Calculation Constants (Average kg CO2 multipliers)
export const FACTORS = {
  electricityPerKWh: 0.82,     // kg CO2 per kWh
  commutePerKm: {
    car: 0.20,
    bike: 0.10,
    bus: 0.05,
    metro: 0.03
  },
  dietType: {
    heavyMeat: 7.2,            // kg CO2 per day
    mediumMeat: 5.6,
    vegetarian: 3.8,
    vegan: 2.9
  }
};
