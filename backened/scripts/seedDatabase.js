import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import State from '../models/State.js';
import District from '../models/District.js';
import Ward from '../models/Ward.js';
import indiaStates from '../data/indiaStates.js';
import indiaDistricts from '../data/indiaDistricts.js';
import indiaWards from '../data/indiaWards.js';

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/krishimitra', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await State.deleteMany({});
    await District.deleteMany({});
    await Ward.deleteMany({});

    // Seed States
    console.log('📍 Seeding states...');
    const states = await State.insertMany(indiaStates);
    console.log(`✅ Successfully seeded ${states.length} states`);

    // Seed Districts
    console.log('🏛️  Seeding districts...');
    const districtsToInsert = [];
    
    for (const [stateName, districts] of Object.entries(indiaDistricts)) {
      const state = states.find(s => s.name === stateName);
      if (state) {
        for (const district of districts) {
          districtsToInsert.push({
            ...district,
            state: state._id
          });
        }
      }
    }
    
    const districts = await District.insertMany(districtsToInsert);
    console.log(`✅ Successfully seeded ${districts.length} districts`);

    const districtsByState = new Map();
    districts.forEach((district) => {
      const stateId = district.state.toString();
      if (!districtsByState.has(stateId)) districtsByState.set(stateId, []);
      districtsByState.get(stateId).push(district);
    });

    const fallbackDistricts = [];
    for (const state of states) {
      if (!districtsByState.has(state._id.toString())) {
        const prefix = (state.code || state.name)
          .replace(/[^A-Z]/gi, '')
          .slice(0, 2)
          .toUpperCase() || 'ST';

        fallbackDistricts.push({
          name: `${state.name} District`,
          code: `${prefix}01`,
          state: state._id,
          population: 0,
          area: 0,
          headquarters: state.capital || state.name,
          coordinates: { latitude: 0, longitude: 0 },
          isActive: true
        });
      }
    }

    let fallbackDistrictsInserted = [];
    if (fallbackDistricts.length) {
      fallbackDistrictsInserted = await District.insertMany(fallbackDistricts);
      districts.push(...fallbackDistrictsInserted);
      console.log(`✅ Added fallback districts for ${fallbackDistrictsInserted.length} states`);
    }

    await Promise.all(states.map((state) => {
      const stateDistrictIds = districts
        .filter((district) => district.state.toString() === state._id.toString())
        .map((district) => district._id);
      return State.updateOne({ _id: state._id }, { $set: { districts: stateDistrictIds } });
    }));

    // Seed Wards
    console.log('🏘️  Seeding wards...');
    const wardsToInsert = [];
    
    for (const [stateName, stateDistricts] of Object.entries(indiaWards)) {
      const state = states.find(s => s.name === stateName);
      if (state) {
        for (const [districtName, districtWards] of Object.entries(stateDistricts)) {
          const district = districts.find(d => d.name === districtName);
          if (district) {
            for (const wardArray of Object.values(districtWards)) {
              for (const ward of wardArray) {
                wardsToInsert.push({
                  ...ward,
                  district: district._id
                });
              }
            }
          }
        }
      }
    }
    
    const wards = wardsToInsert.length ? await Ward.insertMany(wardsToInsert) : [];
    console.log(`✅ Successfully seeded ${wards.length} wards`);

    const existingWardDistrictIds = new Set(wards.map((ward) => ward.district.toString()));
    const fallbackWards = [];

    for (const district of districts) {
      if (!existingWardDistrictIds.has(district._id.toString())) {
        const prefix = (district.code || district.name)
          .replace(/[^A-Z]/gi, '')
          .slice(0, 3)
          .toUpperCase() || 'WRD';

        fallbackWards.push({
          name: `${district.name} Ward`,
          code: `${prefix}01`,
          type: 'ward',
          district: district._id,
          population: 0,
          area: 0,
          coordinates: district.coordinates || { latitude: 0, longitude: 0 },
          pinCode: '000000',
          isActive: true
        });
      }
    }

    let fallbackWardsInserted = [];
    if (fallbackWards.length) {
      fallbackWardsInserted = await Ward.insertMany(fallbackWards);
      wards.push(...fallbackWardsInserted);
      console.log(`✅ Added fallback wards for ${fallbackWardsInserted.length} districts`);
    }

    await Promise.all(districts.map((district) => {
      const districtWardIds = wards
        .filter((ward) => ward.district.toString() === district._id.toString())
        .map((ward) => ward._id);
      return District.updateOne({ _id: district._id }, { $set: { wards: districtWardIds } });
    }));

    // Create indexes for better performance
    console.log('🔧 Creating indexes...');
    await State.createIndexes();
    await District.createIndexes();
    await Ward.createIndexes();

    console.log('🎉 Database seeding completed successfully!');
    console.log(`📊 Summary: ${states.length} states, ${districts.length} districts, ${wards.length} wards`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Database connection closed');
  }
};

// Run the seeding function
seedDatabase();
