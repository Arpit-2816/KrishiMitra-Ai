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
                  state: state._id,
                  district: district._id
                });
              }
            }
          }
        }
      }
    }
    
    const wards = await Ward.insertMany(wardsToInsert);
    console.log(`✅ Successfully seeded ${wards.length} wards`);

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
