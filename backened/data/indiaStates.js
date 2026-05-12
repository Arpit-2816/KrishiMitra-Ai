const indiaStates = [
  {
    name: "Andhra Pradesh",
    code: "AP",
    capital: "Amaravati",
    population: 49386799,
    area: 160205,
    languages: ["Telugu", "Urdu", "Hindi", "Tamil", "Kannada"]
  },
  {
    name: "Arunachal Pradesh",
    code: "AR",
    capital: "Itanagar",
    population: 1383727,
    area: 83743,
    languages: ["English", "Hindi", "Assamese", "Bengali", "Nepali"]
  },
  {
    name: "Assam",
    code: "AS",
    capital: "Dispur",
    population: 31205576,
    area: 78438,
    languages: ["Assamese", "Bengali", "Bodo", "Hindi", "English"]
  },
  {
    name: "Bihar",
    code: "BR",
    capital: "Patna",
    population: 104099452,
    area: 94163,
    languages: ["Hindi", "Urdu", "Maithili", "Bhojpuri", "Magahi"]
  },
  {
    name: "Chhattisgarh",
    code: "CG",
    capital: "Raipur",
    population: 25545198,
    area: 135192,
    languages: ["Hindi", "Chhattisgarhi", "Odia", "English"]
  },
  {
    name: "Goa",
    code: "GA",
    capital: "Panaji",
    population: 1458545,
    area: 3702,
    languages: ["Konkani", "Marathi", "Hindi", "English", "Portuguese"]
  },
  {
    name: "Gujarat",
    code: "GJ",
    capital: "Gandhinagar",
    population: 60439692,
    area: 196244,
    languages: ["Gujarati", "Hindi", "English", "Sindhi", "Marathi"]
  },
  {
    name: "Haryana",
    code: "HR",
    capital: "Chandigarh",
    population: 25351462,
    area: 44212,
    languages: ["Hindi", "Punjabi", "English", "Haryanvi"]
  },
  {
    name: "Himachal Pradesh",
    code: "HP",
    capital: "Shimla",
    population: 6864602,
    area: 55673,
    languages: ["Hindi", "Pahari", "Punjabi", "English"]
  },
  {
    name: "Jharkhand",
    code: "JH",
    capital: "Ranchi",
    population: 32988134,
    area: 79714,
    languages: ["Hindi", "Santhali", "Urdu", "Bengali", "Odia"]
  },
  {
    name: "Karnataka",
    code: "KA",
    capital: "Bengaluru",
    population: 61095297,
    area: 191791,
    languages: ["Kannada", "Urdu", "Telugu", "Tamil", "Hindi", "English"]
  },
  {
    name: "Kerala",
    code: "KL",
    capital: "Thiruvananthapuram",
    population: 33406061,
    area: 38863,
    languages: ["Malayalam", "English", "Hindi", "Tamil", "Kannada"]
  },
  {
    name: "Madhya Pradesh",
    code: "MP",
    capital: "Bhopal",
    population: 72626809,
    area: 308245,
    languages: ["Hindi", "Urdu", "Marathi", "Gujarati", "English"]
  },
  {
    name: "Maharashtra",
    code: "MH",
    capital: "Mumbai",
    population: 112374333,
    area: 307713,
    languages: ["Marathi", "Hindi", "English", "Urdu", "Gujarati"]
  },
  {
    name: "Manipur",
    code: "MN",
    capital: "Imphal",
    population: 2855794,
    area: 22327,
    languages: ["Manipuri", "English", "Hindi", "Bengali", "Nagamese"]
  },
  {
    name: "Meghalaya",
    code: "ML",
    capital: "Shillong",
    population: 2966889,
    area: 22429,
    languages: ["English", "Khasi", "Garo", "Hindi", "Bengali"]
  },
  {
    name: "Mizoram",
    code: "MZ",
    capital: "Aizawl",
    population: 1097206,
    area: 21081,
    languages: ["Mizo", "English", "Hindi", "Bengali", "Chakma"]
  },
  {
    name: "Nagaland",
    code: "NL",
    capital: "Kohima",
    population: 1978502,
    area: 16579,
    languages: ["English", "Hindi", "Nagamese", "Ao", "Konyak"]
  },
  {
    name: "Odisha",
    code: "OD",
    capital: "Bhubaneswar",
    population: 41974218,
    area: 155707,
    languages: ["Odia", "English", "Hindi", "Telugu", "Bengali"]
  },
  {
    name: "Punjab",
    code: "PB",
    capital: "Chandigarh",
    population: 27743338,
    area: 50362,
    languages: ["Punjabi", "Hindi", "English", "Urdu"]
  },
  {
    name: "Rajasthan",
    code: "RJ",
    capital: "Jaipur",
    population: 68548437,
    area: 342239,
    languages: ["Hindi", "Rajasthani", "Urdu", "English", "Gujarati"]
  },
  {
    name: "Sikkim",
    code: "SK",
    capital: "Gangtok",
    population: 610577,
    area: 7096,
    languages: ["English", "Nepali", "Sikkimese", "Hindi", "Bengali"]
  },
  {
    name: "Tamil Nadu",
    code: "TN",
    capital: "Chennai",
    population: 72147030,
    area: 130058,
    languages: ["Tamil", "English", "Telugu", "Kannada", "Hindi", "Urdu"]
  },
  {
    name: "Telangana",
    code: "TS",
    capital: "Hyderabad",
    population: 35003674,
    area: 112077,
    languages: ["Telugu", "Urdu", "Hindi", "English", "Marathi"]
  },
  {
    name: "Tripura",
    code: "TR",
    capital: "Agartala",
    population: 3673917,
    area: 10486,
    languages: ["Bengali", "English", "Kokborok", "Hindi", "Manipuri"]
  },
  {
    name: "Uttar Pradesh",
    code: "UP",
    capital: "Lucknow",
    population: 199812341,
    area: 240928,
    languages: ["Hindi", "Urdu", "English", "Bhojpuri", "Awadhi"]
  },
  {
    name: "Uttarakhand",
    code: "UK",
    capital: "Dehradun",
    population: 10086292,
    area: 53483,
    languages: ["Hindi", "Sanskrit", "Garhwali", "Kumaoni", "English"]
  },
  {
    name: "West Bengal",
    code: "WB",
    capital: "Kolkata",
    population: 91276115,
    area: 88752,
    languages: ["Bengali", "English", "Hindi", "Urdu", "Nepali"]
  }
];

export default indiaStates;
