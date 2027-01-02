// Comprehensive Geographic & Routing Engine for India and Global Corridors
// Supports all Indian states, districts, metropolitan regions, expressways, and international hubs.

export const INDIA_AND_WORLD_LOCATIONS = {
  // Karnataka (Primary & In-Depth Coverage)
  'bangalore': { lat: 12.9716, lon: 77.5946, name: 'Bengaluru, Karnataka, India', road: 'NH 44 / Outer Ring Road (ORR)', state: 'Karnataka', type: 'Metro' },
  'bengaluru': { lat: 12.9716, lon: 77.5946, name: 'Bengaluru, Karnataka, India', road: 'NH 44 / Outer Ring Road (ORR)', state: 'Karnataka', type: 'Metro' },
  'chikkaballapur': { lat: 13.4325, lon: 77.7275, name: 'Chikkaballapur, Karnataka, India', road: 'NH 44 (Bengaluru-Hyderabad National Highway)', state: 'Karnataka', type: 'District' },
  'chikallapur': { lat: 13.4325, lon: 77.7275, name: 'Chikkaballapur, Karnataka, India', road: 'NH 44 (Bengaluru-Hyderabad National Highway)', state: 'Karnataka', type: 'District' },
  'doddaballapur': { lat: 13.2930, lon: 77.5430, name: 'Doddaballapur, Karnataka, India', road: 'SH 9 / Doddaballapur Main Road', state: 'Karnataka', type: 'City' },
  'kempegowda airport': { lat: 13.1986, lon: 77.7066, name: 'Kempegowda International Airport (BLR), Bengaluru', road: 'NH 44 Airport Expressway (KIAL Tollway)', state: 'Karnataka', type: 'Airport' },
  'kia': { lat: 13.1986, lon: 77.7066, name: 'Kempegowda International Airport (BLR), Bengaluru', road: 'NH 44 Airport Expressway', state: 'Karnataka', type: 'Airport' },
  'devanahalli': { lat: 13.2483, lon: 77.7128, name: 'Devanahalli, Bengaluru Rural, Karnataka', road: 'NH 44 / Bellary Road', state: 'Karnataka', type: 'City' },
  'hebbal': { lat: 13.0358, lon: 77.5970, name: 'Hebbal, Bengaluru, Karnataka', road: 'Hebbal Flyover / Bellary Road (NH 44)', state: 'Karnataka', type: 'Hub' },
  'yelahanka': { lat: 13.1007, lon: 77.5963, name: 'Yelahanka, Bengaluru, Karnataka', road: 'NH 44 / Doddaballapur Road', state: 'Karnataka', type: 'Hub' },
  'electronic city': { lat: 12.8452, lon: 77.6602, name: 'Electronic City, Bengaluru, Karnataka', road: 'Hosur Road Elevated Tollway (NH 44)', state: 'Karnataka', type: 'Tech Hub' },
  'whitefield': { lat: 12.9698, lon: 77.7499, name: 'Whitefield, Bengaluru, Karnataka', road: 'ITPB Main Road / Whitefield Road', state: 'Karnataka', type: 'Tech Hub' },
  'koramangala': { lat: 12.9352, lon: 77.6245, name: 'Koramangala, Bengaluru, Karnataka', road: 'Hosur Road / Intermediate Ring Road', state: 'Karnataka', type: 'Urban' },
  'indiranagar': { lat: 12.9784, lon: 77.6408, name: 'Indiranagar, Bengaluru, Karnataka', road: '100 Feet Road / Old Airport Road', state: 'Karnataka', type: 'Urban' },
  'silk board': { lat: 12.9177, lon: 77.6238, name: 'Central Silk Board, Bengaluru, Karnataka', road: 'Central Silk Board Junction (Hosur Rd & ORR)', state: 'Karnataka', type: 'Junction' },
  'marathahalli': { lat: 12.9591, lon: 77.6974, name: 'Marathahalli, Bengaluru, Karnataka', road: 'Outer Ring Road (ORR) Tech Corridor', state: 'Karnataka', type: 'Hub' },
  'bellandur': { lat: 12.9304, lon: 77.6784, name: 'Bellandur, Bengaluru, Karnataka', road: 'Outer Ring Road (ORR)', state: 'Karnataka', type: 'Tech Hub' },
  'hsr layout': { lat: 12.9121, lon: 77.6446, name: 'HSR Layout, Bengaluru, Karnataka', road: '27th Main Road / ORR', state: 'Karnataka', type: 'Urban' },
  'mysore': { lat: 12.2958, lon: 76.6394, name: 'Mysuru, Karnataka, India', road: 'NH 275 (Bengaluru-Mysuru 10-Lane Expressway)', state: 'Karnataka', type: 'City' },
  'mysuru': { lat: 12.2958, lon: 76.6394, name: 'Mysuru, Karnataka, India', road: 'NH 275 (Bengaluru-Mysuru 10-Lane Expressway)', state: 'Karnataka', type: 'City' },
  'kolar': { lat: 13.1378, lon: 78.1291, name: 'Kolar, Karnataka, India', road: 'NH 75 (Bengaluru-Chennai Highway)', state: 'Karnataka', type: 'District' },
  'tumkur': { lat: 13.3379, lon: 77.1173, name: 'Tumakuru, Karnataka, India', road: 'NH 48 (Bengaluru-Pune Highway)', state: 'Karnataka', type: 'District' },
  'tumakuru': { lat: 13.3379, lon: 77.1173, name: 'Tumakuru, Karnataka, India', road: 'NH 48 (Bengaluru-Pune Highway)', state: 'Karnataka', type: 'District' },
  'hosur': { lat: 12.7409, lon: 77.8253, name: 'Hosur, Tamil Nadu / Bengaluru Border', road: 'NH 44 (Bengaluru-Hosur Industrial Corridor)', state: 'Tamil Nadu', type: 'City' },
  'mangalore': { lat: 12.9141, lon: 74.8560, name: 'Mangaluru, Karnataka, India', road: 'NH 66 / NH 75 Coastal Corridor', state: 'Karnataka', type: 'Port City' },
  'mangaluru': { lat: 12.9141, lon: 74.8560, name: 'Mangaluru, Karnataka, India', road: 'NH 66 / NH 75 Coastal Corridor', state: 'Karnataka', type: 'Port City' },
  'hubli': { lat: 15.3647, lon: 75.1240, name: 'Hubballi, Karnataka, India', road: 'NH 48 Pune-Bengaluru Golden Quadrilateral', state: 'Karnataka', type: 'City' },
  'hubballi': { lat: 15.3647, lon: 75.1240, name: 'Hubballi, Karnataka, India', road: 'NH 48 Pune-Bengaluru Golden Quadrilateral', state: 'Karnataka', type: 'City' },
  'dharwad': { lat: 15.4589, lon: 75.0078, name: 'Dharwad, Karnataka, India', road: 'NH 48 Corridor / PB Road', state: 'Karnataka', type: 'City' },
  'belgaum': { lat: 15.8497, lon: 74.4977, name: 'Belagavi, Karnataka, India', road: 'NH 48 Maharashtra-Karnataka Highway', state: 'Karnataka', type: 'City' },
  'belagavi': { lat: 15.8497, lon: 74.4977, name: 'Belagavi, Karnataka, India', road: 'NH 48 Maharashtra-Karnataka Highway', state: 'Karnataka', type: 'City' },
  'mandya': { lat: 12.5244, lon: 76.8958, name: 'Mandya, Karnataka, India', road: 'Bengaluru-Mysuru Expressway (NH 275)', state: 'Karnataka', type: 'District' },
  'hassan': { lat: 13.0072, lon: 76.0963, name: 'Hassan, Karnataka, India', road: 'NH 75 Mangaluru-Bengaluru Highway', state: 'Karnataka', type: 'District' },
  'shimoga': { lat: 13.9299, lon: 75.5681, name: 'Shivamogga, Karnataka, India', road: 'NH 69 Corridor', state: 'Karnataka', type: 'District' },
  'shivamogga': { lat: 13.9299, lon: 75.5681, name: 'Shivamogga, Karnataka, India', road: 'NH 69 Corridor', state: 'Karnataka', type: 'District' },
  'davangere': { lat: 14.4644, lon: 75.9218, name: 'Davanagere, Karnataka, India', road: 'NH 48 Expressway Corridor', state: 'Karnataka', type: 'District' },
  'bellary': { lat: 15.1394, lon: 76.9214, name: 'Ballari, Karnataka, India', road: 'NH 67 Ballari-Hospet Highway', state: 'Karnataka', type: 'District' },
  'ballari': { lat: 15.1394, lon: 76.9214, name: 'Ballari, Karnataka, India', road: 'NH 67 Ballari-Hospet Highway', state: 'Karnataka', type: 'District' },
  'udupi': { lat: 13.3409, lon: 74.7421, name: 'Udupi, Karnataka, India', road: 'NH 66 Coastal Highway', state: 'Karnataka', type: 'District' },
  'chikkamagaluru': { lat: 13.3161, lon: 75.7720, name: 'Chikkamagaluru, Karnataka, India', road: 'SH 57 / Malnad Highway', state: 'Karnataka', type: 'District' },
  'bijapur': { lat: 16.8302, lon: 75.7100, name: 'Vijayapura, Karnataka, India', road: 'NH 50 Corridor', state: 'Karnataka', type: 'District' },
  'vijayapura': { lat: 16.8302, lon: 75.7100, name: 'Vijayapura, Karnataka, India', road: 'NH 50 Corridor', state: 'Karnataka', type: 'District' },
  'gulbarga': { lat: 17.3297, lon: 76.8343, name: 'Kalaburagi, Karnataka, India', road: 'NH 150 Corridor', state: 'Karnataka', type: 'District' },
  'kalaburagi': { lat: 17.3297, lon: 76.8343, name: 'Kalaburagi, Karnataka, India', road: 'NH 150 Corridor', state: 'Karnataka', type: 'District' },
  'bidar': { lat: 17.9104, lon: 77.5199, name: 'Bidar, Karnataka, India', road: 'NH 50 Corridor', state: 'Karnataka', type: 'District' },
  'raichur': { lat: 16.2076, lon: 77.3463, name: 'Raichur, Karnataka, India', road: 'SH 167 Corridor', state: 'Karnataka', type: 'District' },
  'chitradurga': { lat: 14.2251, lon: 76.3980, name: 'Chitradurga, Karnataka, India', road: 'NH 48 / NH 50 Junction', state: 'Karnataka', type: 'District' },
  'ramanagara': { lat: 12.7209, lon: 77.2799, name: 'Ramanagara, Karnataka, India', road: 'NH 275 Bengaluru-Mysuru Expressway', state: 'Karnataka', type: 'District' },

  // Maharashtra & Western India
  'mumbai': { lat: 19.0760, lon: 72.8777, name: 'Mumbai, Maharashtra, India', road: 'Western Express Highway / Atal Setu (MTHL)', state: 'Maharashtra', type: 'Metro' },
  'bombay': { lat: 19.0760, lon: 72.8777, name: 'Mumbai, Maharashtra, India', road: 'Western Express Highway / Atal Setu (MTHL)', state: 'Maharashtra', type: 'Metro' },
  'navi mumbai': { lat: 19.0330, lon: 73.0297, name: 'Navi Mumbai, Maharashtra, India', road: 'Sion-Panvel Expressway / Palm Beach Road', state: 'Maharashtra', type: 'Metro' },
  'thane': { lat: 19.2183, lon: 72.9781, name: 'Thane, Maharashtra, India', road: 'Eastern Express Highway / Ghodbunder Road', state: 'Maharashtra', type: 'City' },
  'pune': { lat: 18.5204, lon: 73.8567, name: 'Pune, Maharashtra, India', road: 'Mumbai-Pune Expressway / Katraj-Dehu Road Bypass', state: 'Maharashtra', type: 'Metro' },
  'nagpur': { lat: 21.1458, lon: 79.0882, name: 'Nagpur, Maharashtra, India', road: 'Samruddhi Mahamarg / Ring Road', state: 'Maharashtra', type: 'City' },
  'nashik': { lat: 19.9975, lon: 73.7898, name: 'Nashik, Maharashtra, India', road: 'Mumbai-Agra Highway (NH 60)', state: 'Maharashtra', type: 'City' },
  'aurangabad': { lat: 19.8762, lon: 75.3433, name: 'Chhatrapati Sambhajinagar, Maharashtra', road: 'Jalna Road / Samruddhi Expressway Spur', state: 'Maharashtra', type: 'City' },
  'ahmedabad': { lat: 23.0225, lon: 72.5714, name: 'Ahmedabad, Gujarat, India', road: 'Sardar Patel Ring Road / SG Highway', state: 'Gujarat', type: 'Metro' },
  'surat': { lat: 21.1702, lon: 72.8311, name: 'Surat, Gujarat, India', road: 'Surat-Dumas Road / Ring Road', state: 'Gujarat', type: 'City' },
  'vadodara': { lat: 22.3072, lon: 73.1812, name: 'Vadodara, Gujarat, India', road: 'NE-1 (Ahmedabad-Vadodara Expressway)', state: 'Gujarat', type: 'City' },
  'rajkot': { lat: 22.3039, lon: 70.8022, name: 'Rajkot, Gujarat, India', road: '150 Feet Ring Road', state: 'Gujarat', type: 'City' },
  'goa': { lat: 15.2993, lon: 74.1240, name: 'Goa, India', road: 'NH 66 Coastal Highway / Atal Setu Mandovi', state: 'Goa', type: 'State' },
  'panaji': { lat: 15.4909, lon: 73.8278, name: 'Panaji, Goa, India', road: 'NH 66 / Mandovi River Bypass', state: 'Goa', type: 'Capital' },

  // Delhi NCR & North India
  'delhi': { lat: 28.6139, lon: 77.2090, name: 'New Delhi, Delhi NCR, India', road: 'Outer Ring Road / Barapullah Elevated / NH 48', state: 'Delhi', type: 'Capital' },
  'new delhi': { lat: 28.6139, lon: 77.2090, name: 'New Delhi, Delhi NCR, India', road: 'Inner Ring Road / Connaught Place Radial', state: 'Delhi', type: 'Capital' },
  'noida': { lat: 28.5355, lon: 77.3910, name: 'Noida, Uttar Pradesh, India', road: 'Noida-Greater Noida Expressway / DND Flyway', state: 'Uttar Pradesh', type: 'NCR' },
  'greater noida': { lat: 28.4744, lon: 77.5040, name: 'Greater Noida, Uttar Pradesh, India', road: 'Yamuna Expressway to Agra', state: 'Uttar Pradesh', type: 'NCR' },
  'gurgaon': { lat: 28.4595, lon: 77.0266, name: 'Gurugram, Haryana, India', road: 'Delhi-Gurgaon Expressway (NH 48) / Golf Course Rd', state: 'Haryana', type: 'NCR' },
  'gurugram': { lat: 28.4595, lon: 77.0266, name: 'Gurugram, Haryana, India', road: 'Delhi-Gurgaon Expressway (NH 48)', state: 'Haryana', type: 'NCR' },
  'faridabad': { lat: 28.4089, lon: 77.3178, name: 'Faridabad, Haryana, India', road: 'Delhi-Mathura Road (NH 19)', state: 'Haryana', type: 'NCR' },
  'ghaziabad': { lat: 28.6692, lon: 77.4538, name: 'Ghaziabad, Uttar Pradesh, India', road: 'Delhi-Meerut Expressway (NE-3)', state: 'Uttar Pradesh', type: 'NCR' },
  'jaipur': { lat: 26.9124, lon: 75.7873, name: 'Jaipur, Rajasthan, India', road: 'NH 48 / Tonk Road / JLN Marg', state: 'Rajasthan', type: 'City' },
  'chandigarh': { lat: 30.7333, lon: 76.7794, name: 'Chandigarh, India', road: 'Himalayan Expressway / Madhya Marg', state: 'Chandigarh', type: 'Capital' },
  'lucknow': { lat: 26.8467, lon: 80.9462, name: 'Lucknow, Uttar Pradesh, India', road: 'Agra-Lucknow Expressway / Shaheed Path', state: 'Uttar Pradesh', type: 'Capital' },
  'kanpur': { lat: 26.4499, lon: 80.3319, name: 'Kanpur, Uttar Pradesh, India', road: 'GT Road / NH 19 Corridor', state: 'Uttar Pradesh', type: 'City' },
  'varanasi': { lat: 25.3176, lon: 82.9739, name: 'Varanasi, Uttar Pradesh, India', road: 'Ring Road Phase 2 / NH 19', state: 'Uttar Pradesh', type: 'City' },
  'agra': { lat: 27.1767, lon: 78.0081, name: 'Agra, Uttar Pradesh, India', road: 'Yamuna Expressway / MG Road', state: 'Uttar Pradesh', type: 'City' },
  'amritsar': { lat: 31.6340, lon: 74.8723, name: 'Amritsar, Punjab, India', road: 'Grand Trunk Road (NH 3)', state: 'Punjab', type: 'City' },
  'ludhiana': { lat: 30.9010, lon: 75.8573, name: 'Ludhiana, Punjab, India', road: 'Ferozepur Road / NH 44', state: 'Punjab', type: 'City' },
  'bhopal': { lat: 23.2599, lon: 77.4126, name: 'Bhopal, Madhya Pradesh, India', road: 'Hoshangabad Road / VIP Road', state: 'Madhya Pradesh', type: 'Capital' },
  'indore': { lat: 22.7196, lon: 75.8577, name: 'Indore, Madhya Pradesh, India', road: 'Super Corridor / AB Road (NH 52)', state: 'Madhya Pradesh', type: 'City' },

  // South India (Tamil Nadu, Telangana, Andhra Pradesh, Kerala)
  'chennai': { lat: 13.0827, lon: 80.2707, name: 'Chennai, Tamil Nadu, India', road: 'Grand Southern Trunk (GST) Road / OMR IT Corridor', state: 'Tamil Nadu', type: 'Metro' },
  'madras': { lat: 13.0827, lon: 80.2707, name: 'Chennai, Tamil Nadu, India', road: 'Grand Southern Trunk (GST) Road / OMR', state: 'Tamil Nadu', type: 'Metro' },
  'coimbatore': { lat: 11.0168, lon: 76.9558, name: 'Coimbatore, Tamil Nadu, India', road: 'Avinashi Road / NH 544', state: 'Tamil Nadu', type: 'City' },
  'madurai': { lat: 9.9252, lon: 78.1198, name: 'Madurai, Tamil Nadu, India', road: 'NH 44 / Madurai Ring Road', state: 'Tamil Nadu', type: 'City' },
  'salem': { lat: 11.6643, lon: 78.1460, name: 'Salem, Tamil Nadu, India', road: 'NH 44 / NH 544 Junction', state: 'Tamil Nadu', type: 'City' },
  'hyderabad': { lat: 17.3850, lon: 78.4867, name: 'Hyderabad, Telangana, India', road: 'Nehru Outer Ring Road (ORR) / PVNR Elevated Expressway', state: 'Telangana', type: 'Metro' },
  'secunderabad': { lat: 17.4399, lon: 78.4983, name: 'Secunderabad, Telangana, India', road: 'Sardar Patel Road / NH 44', state: 'Telangana', type: 'Metro' },
  'hitec city': { lat: 17.4435, lon: 78.3772, name: 'Hitec City, Cyberabad, Hyderabad', road: 'Hitec City Main Road / ORR Phase 2', state: 'Telangana', type: 'Tech Hub' },
  'gachibowli': { lat: 17.4401, lon: 78.3489, name: 'Gachibowli, Hyderabad, Telangana', road: 'Financial District Main Road / ORR', state: 'Telangana', type: 'Tech Hub' },
  'warangal': { lat: 17.9689, lon: 79.5941, name: 'Warangal, Telangana, India', road: 'NH 163 Hyderabad-Warangal Highway', state: 'Telangana', type: 'City' },
  'visakhapatnam': { lat: 17.6868, lon: 83.2185, name: 'Visakhapatnam, Andhra Pradesh, India', road: 'NH 16 / Beach Road Corridor', state: 'Andhra Pradesh', type: 'Port City' },
  'vizag': { lat: 17.6868, lon: 83.2185, name: 'Visakhapatnam, Andhra Pradesh, India', road: 'NH 16 / Beach Road Corridor', state: 'Andhra Pradesh', type: 'Port City' },
  'vijayawada': { lat: 16.5062, lon: 80.6480, name: 'Vijayawada, Andhra Pradesh, India', road: 'NH 16 / Kanaka Durga Flyover', state: 'Andhra Pradesh', type: 'City' },
  'guntur': { lat: 16.3067, lon: 80.4365, name: 'Guntur, Andhra Pradesh, India', road: 'NH 16 Corridor', state: 'Andhra Pradesh', type: 'City' },
  'tirupati': { lat: 13.6288, lon: 79.4192, name: 'Tirupati, Andhra Pradesh, India', road: 'NH 71 / Alipiri Bypass', state: 'Andhra Pradesh', type: 'City' },
  'kochi': { lat: 9.9312, lon: 76.2673, name: 'Kochi, Kerala, India', road: 'NH 66 / Edappally-Aroor Bypass', state: 'Kerala', type: 'Port City' },
  'cochin': { lat: 9.9312, lon: 76.2673, name: 'Kochi, Kerala, India', road: 'NH 66 / Edappally-Aroor Bypass', state: 'Kerala', type: 'Port City' },
  'ernakulam': { lat: 9.9816, lon: 76.2999, name: 'Ernakulam, Kerala, India', road: 'NH 66 / MG Road Corridor', state: 'Kerala', type: 'City' },
  'trivandrum': { lat: 8.5241, lon: 76.9366, name: 'Thiruvananthapuram, Kerala, India', road: 'NH 66 / Kazhakkoottam Bypass', state: 'Kerala', type: 'Capital' },
  'thiruvananthapuram': { lat: 8.5241, lon: 76.9366, name: 'Thiruvananthapuram, Kerala, India', road: 'NH 66 / Kazhakkoottam Bypass', state: 'Kerala', type: 'Capital' },
  'kozhikode': { lat: 11.2588, lon: 75.7804, name: 'Kozhikode, Kerala, India', road: 'NH 66 Bypass Corridor', state: 'Kerala', type: 'City' },
  'sabarimala': { lat: 9.4366, lon: 77.0804, name: 'Sabarimala, Pathanamthitta, Kerala, India', road: 'Pamba-Sabarimala Forest Corridor / SH 1 / NH 183', state: 'Kerala', type: 'Pilgrimage' },
  'pamba': { lat: 9.4090, lon: 77.0680, name: 'Pamba, Pathanamthitta, Kerala, India', road: 'Pamba Triveni / SH 183 Approach Road', state: 'Kerala', type: 'Pilgrimage' },
  'pathanamthitta': { lat: 9.2648, lon: 76.7870, name: 'Pathanamthitta, Kerala, India', road: 'TK Road / MC Road (SH 1)', state: 'Kerala', type: 'District' },
  'kottayam': { lat: 9.5916, lon: 76.5222, name: 'Kottayam, Kerala, India', road: 'MC Road (SH 1) / NH 183', state: 'Kerala', type: 'District' },
  'thrissur': { lat: 10.5276, lon: 76.2144, name: 'Thrissur, Kerala, India', road: 'NH 544 / NH 66 Junction', state: 'Kerala', type: 'District' },
  'kannur': { lat: 11.8745, lon: 75.3704, name: 'Kannur, Kerala, India', road: 'NH 66 Coastal Highway', state: 'Kerala', type: 'District' },
  'kollam': { lat: 8.8932, lon: 76.6141, name: 'Kollam, Kerala, India', road: 'NH 66 / NH 183 Junction', state: 'Kerala', type: 'District' },
  'alappuzha': { lat: 9.4981, lon: 76.3388, name: 'Alappuzha, Kerala, India', road: 'NH 66 Coastal Corridor', state: 'Kerala', type: 'District' },
  'munnar': { lat: 10.0889, lon: 77.0595, name: 'Munnar, Idukki, Kerala, India', road: 'NH 85 (Kochi-Dhanushkodi Highway)', state: 'Kerala', type: 'Hill Station' },
  'kanyakumari': { lat: 8.0883, lon: 77.5385, name: 'Kanniyakumari, Tamil Nadu, India', road: 'NH 44 Southern Terminus', state: 'Tamil Nadu', type: 'Landmark' },
  'rameswaram': { lat: 9.2876, lon: 79.3129, name: 'Rameswaram, Tamil Nadu, India', road: 'NH 87 / Pamban Bridge Corridor', state: 'Tamil Nadu', type: 'Pilgrimage' },
  'ooty': { lat: 11.4102, lon: 76.6950, name: 'Ooty (Udhagamandalam), Tamil Nadu, India', road: 'NH 181 Ghat Highway', state: 'Tamil Nadu', type: 'Hill Station' },
  'pondicherry': { lat: 11.9416, lon: 79.8083, name: 'Puducherry, India', road: 'East Coast Road (ECR) / NH 32', state: 'Puducherry', type: 'UT Capital' },
  'puducherry': { lat: 11.9416, lon: 79.8083, name: 'Puducherry, India', road: 'East Coast Road (ECR) / NH 32', state: 'Puducherry', type: 'UT Capital' },
  'srinagar': { lat: 34.0837, lon: 74.7973, name: 'Srinagar, Jammu & Kashmir, India', road: 'NH 44 Northern Terminus', state: 'Jammu & Kashmir', type: 'Capital' },
  'jammu': { lat: 32.7266, lon: 74.8570, name: 'Jammu, Jammu & Kashmir, India', road: 'NH 44 Jammu-Srinagar Highway', state: 'Jammu & Kashmir', type: 'City' },
  'leh': { lat: 34.1526, lon: 77.5771, name: 'Leh, Ladakh, India', road: 'NH 3 / NH 1 Himalayan Highway', state: 'Ladakh', type: 'Capital' },
  'shimla': { lat: 31.1048, lon: 77.1734, name: 'Shimla, Himachal Pradesh, India', road: 'NH 5 Himalayan Expressway', state: 'Himachal Pradesh', type: 'Capital' },
  'manali': { lat: 32.2432, lon: 77.1892, name: 'Manali, Himachal Pradesh, India', road: 'NH 3 / Atal Tunnel Corridor', state: 'Himachal Pradesh', type: 'Hill Station' },
  'dehradun': { lat: 30.3165, lon: 78.0322, name: 'Dehradun, Uttarakhand, India', road: 'NH 7 / Delhi-Dehradun Expressway', state: 'Uttarakhand', type: 'Capital' },
  'haridwar': { lat: 29.9457, lon: 78.1642, name: 'Haridwar, Uttarakhand, India', road: 'NH 334 Corridor', state: 'Uttarakhand', type: 'Pilgrimage' },
  'rishikesh': { lat: 30.0869, lon: 78.2676, name: 'Rishikesh, Uttarakhand, India', road: 'NH 7 Char Dham Highway', state: 'Uttarakhand', type: 'Pilgrimage' },
  'ayodhya': { lat: 26.7922, lon: 82.1998, name: 'Ayodhya, Uttar Pradesh, India', road: 'NH 27 / Ram Path Corridor', state: 'Uttar Pradesh', type: 'Pilgrimage' },
  'shirdi': { lat: 19.7645, lon: 74.4762, name: 'Shirdi, Maharashtra, India', road: 'Samruddhi Mahamarg Spur / NH 160', state: 'Maharashtra', type: 'Pilgrimage' },
  'ujjain': { lat: 23.1765, lon: 75.7885, name: 'Ujjain, Madhya Pradesh, India', road: 'SH 27 / Indore-Ujjain Highway', state: 'Madhya Pradesh', type: 'Pilgrimage' },
  'jodhpur': { lat: 26.2389, lon: 73.0243, name: 'Jodhpur, Rajasthan, India', road: 'NH 62 / Ring Road', state: 'Rajasthan', type: 'City' },
  'udaipur': { lat: 24.5854, lon: 73.7125, name: 'Udaipur, Rajasthan, India', road: 'NH 48 / NH 27 Junction', state: 'Rajasthan', type: 'City' },

  // East, Central & North-East India
  'kolkata': { lat: 22.5726, lon: 88.3639, name: 'Kolkata, West Bengal, India', road: 'EM Bypass / Vidyasagar Setu (NH 16)', state: 'West Bengal', type: 'Metro' },
  'calcutta': { lat: 22.5726, lon: 88.3639, name: 'Kolkata, West Bengal, India', road: 'EM Bypass / Vidyasagar Setu (NH 16)', state: 'West Bengal', type: 'Metro' },
  'patna': { lat: 25.5941, lon: 85.1376, name: 'Patna, Bihar, India', road: 'Ganga Pathway (Marine Drive) / Bailey Road', state: 'Bihar', type: 'Capital' },
  'bhubaneswar': { lat: 20.2961, lon: 85.8245, name: 'Bhubaneswar, Odisha, India', road: 'Janpath / NH 16 Cuttack Highway', state: 'Odisha', type: 'Capital' },
  'ranchi': { lat: 23.3441, lon: 85.3096, name: 'Ranchi, Jharkhand, India', road: 'Ring Road / Kanke Road', state: 'Jharkhand', type: 'Capital' },
  'raipur': { lat: 21.2514, lon: 81.6296, name: 'Raipur, Chhattisgarh, India', road: 'NH 53 / Ring Road 1', state: 'Chhattisgarh', type: 'Capital' },
  'guwahati': { lat: 26.1445, lon: 91.7362, name: 'Guwahati, Assam, India', road: 'GS Road / NH 27 East-West Corridor', state: 'Assam', type: 'Hub' },
  'shillong': { lat: 25.5788, lon: 91.8933, name: 'Shillong, Meghalaya, India', road: 'NH 6 Shillong Bypass', state: 'Meghalaya', type: 'Capital' },
  'gangtok': { lat: 27.3389, lon: 88.6065, name: 'Gangtok, Sikkim, India', road: 'NH 10 Himalayan Highway', state: 'Sikkim', type: 'Capital' },
  'darjeeling': { lat: 27.0410, lon: 88.2663, name: 'Darjeeling, West Bengal, India', road: 'NH 110 Hill Cart Road', state: 'West Bengal', type: 'Hill Station' },
  'imphal': { lat: 24.8170, lon: 93.9368, name: 'Imphal, Manipur, India', road: 'NH 2 / Asian Highway 1', state: 'Manipur', type: 'Capital' },
  'agartala': { lat: 23.8315, lon: 91.2868, name: 'Agartala, Tripura, India', road: 'NH 8 Corridor', state: 'Tripura', type: 'Capital' },
  'tawang': { lat: 27.5861, lon: 91.8594, name: 'Tawang, Arunachal Pradesh, India', road: 'NH 13 Trans-Arunachal Highway', state: 'Arunachal Pradesh', type: 'District' },
  'port blair': { lat: 11.6234, lon: 92.7265, name: 'Sri Vijaya Puram (Port Blair), Andaman & Nicobar', road: 'NH 4 Andaman Trunk Road', state: 'Andaman & Nicobar', type: 'UT Capital' },

  // Global Hubs
  'new york': { lat: 40.7128, lon: -74.0060, name: 'New York City, NY, USA', road: 'Broadway / I-95 Corridor', state: 'New York', type: 'Global' },
  'times square': { lat: 40.7580, lon: -73.9855, name: 'Times Square, New York, NY', road: '7th Avenue / Broadway', state: 'New York', type: 'Global' },
  'jfk airport': { lat: 40.6413, lon: -73.7781, name: 'JFK International Airport, NY', road: 'Van Wyck Expressway (I-678)', state: 'New York', type: 'Global' },
  'los angeles': { lat: 34.0522, lon: -118.2437, name: 'Los Angeles, CA, USA', road: 'Santa Monica Freeway (I-10)', state: 'California', type: 'Global' },
  'lax airport': { lat: 33.9416, lon: -118.4085, name: 'Los Angeles Intl Airport (LAX)', road: 'San Diego Freeway (I-405)', state: 'California', type: 'Global' },
  'chicago': { lat: 41.8781, lon: -87.6298, name: 'Chicago, IL, USA', road: 'Dan Ryan Expressway (I-90/I-94)', state: 'Illinois', type: 'Global' },
  'london': { lat: 51.5074, lon: -0.1278, name: 'London, United Kingdom', road: 'M25 Orbital / A40 Westway', state: 'UK', type: 'Global' },
  'heathrow': { lat: 51.4700, lon: -0.4543, name: 'Heathrow Airport, London', road: 'M4 Motorway Corridor', state: 'UK', type: 'Global' },
  'singapore': { lat: 1.3521, lon: 103.8198, name: 'Singapore', road: 'Pan Island Expressway (PIE)', state: 'Singapore', type: 'Global' },
  'dubai': { lat: 25.2048, lon: 55.2708, name: 'Dubai, UAE', road: 'Sheikh Zayed Road (E11)', state: 'UAE', type: 'Global' },
  'tokyo': { lat: 35.6762, lon: 139.6503, name: 'Tokyo, Japan', road: 'Shuto Expressway Route', state: 'Japan', type: 'Global' },
  'sydney': { lat: -33.8688, lon: 151.2093, name: 'Sydney, Australia', road: 'M1 Motorway / Harbour Bridge', state: 'Australia', type: 'Global' }
};

// Common spelling variations, colloquial terms, and abbreviations
export const COMMON_ALIASES = {
  'chikallapur': 'chikkaballapur',
  'chikballapur': 'chikkaballapur',
  'chickballapur': 'chikkaballapur',
  'chickballapura': 'chikkaballapur',
  'chikkaballapura': 'chikkaballapur',
  'dodballapur': 'doddaballapur',
  'dodballapura': 'doddaballapur',
  'bengaluru': 'bangalore',
  'blr': 'bangalore',
  'mysuru': 'mysore',
  'bombay': 'mumbai',
  'madras': 'chennai',
  'calcutta': 'kolkata',
  'gurugram': 'gurgaon',
  'baroda': 'vadodara',
  'trivandrum': 'thiruvananthapuram',
  'cochin': 'kochi',
  'calicut': 'kozhikode',
  'vizag': 'visakhapatnam',
  'hubli': 'hubballi',
  'dharwad': 'hubballi',
  'shivamogga': 'shimoga',
  'ballari': 'bellary',
  'belagavi': 'belgaum',
  'mangaluru': 'mangalore',
  'tumakuru': 'tumkur',
  'kalaburagi': 'gulbarga',
  'sabarimalai': 'sabarimala',
  'sabari': 'sabarimala',
  'pampa': 'pamba',
  'pamba river': 'pamba',
  'kanniyakumari': 'kanyakumari',
  'cape comorin': 'kanyakumari',
  'pondicherry': 'puducherry',
  'ernakulam': 'kochi',
  'alleppey': 'alappuzha',
  'quilon': 'kollam',
  'trichur': 'thrissur',
  'banaras': 'varanasi',
  'kashi': 'varanasi',
  'prayagraj': 'varanasi'
};

const GEO_USER_AGENT = 'FutureTrafficAI/1.4 (https://future-traffic-prediction-system.vercel.app)';
const INDIA_BBOX = '68.0,6.5,97.5,37.5';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_CACHE_SIZE = 500;

const geocodeCache = new Map();
const searchCache = new Map();
const reverseCache = new Map();

function getCached(map, key) {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.exp) {
    map.delete(key);
    return undefined;
  }
  return entry.val;
}

function setCached(map, key, val) {
  if (map.size >= MAX_CACHE_SIZE) {
    const oldest = map.keys().next().value;
    map.delete(oldest);
  }
  map.set(key, { val, exp: Date.now() + CACHE_TTL_MS });
}

export function normalizeStr(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeIndianQuery(raw) {
  return String(raw || '')
    .trim()
    .replace(/\bkeralam\b/gi, 'Kerala')
    .replace(/\bbengalooru\b/gi, 'Bengaluru')
    .replace(/\bchikallapur\b/gi, 'Chikkaballapur')
    .replace(/\bchikballapura?\b/gi, 'Chikkaballapur')
    .replace(/\bchickballapura?\b/gi, 'Chikkaballapur')
    .replace(/\bsabarimalai\b/gi, 'Sabarimala')
    .replace(/\s+/g, ' ');
}

export function levenshteinDistance(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
  }
  return d[m][n];
}

export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371.0;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function parseDirectCoords(raw) {
  if (!raw || !raw.includes(',')) return null;
  const parts = raw.split(',').map((p) => p.trim());
  if (parts.length !== 2) return null;
  if (!/^-?\d+(\.\d+)?$/.test(parts[0]) || !/^-?\d+(\.\d+)?$/.test(parts[1])) return null;
  const lat = parseFloat(parts[0]);
  const lon = parseFloat(parts[1]);
  if (Number.isNaN(lat) || Number.isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return null;
  }
  return {
    name: `Coordinates [${lat.toFixed(4)}, ${lon.toFixed(4)}]`,
    road: 'Regional Highway Route',
    state: lat >= 6.5 && lat <= 37.5 && lon >= 68.0 && lon <= 97.5 ? 'India' : 'Global',
    lat,
    lon,
    source: 'coordinates'
  };
}

function buildPhotonResult(feature) {
  const props = feature?.properties || {};
  const coords = feature?.geometry?.coordinates || [];
  if (coords.length < 2) return null;
  const lon = Number(coords[0]);
  const lat = Number(coords[1]);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;

  const primary = props.name || props.city || props.county || props.state || 'India Location';
  const parts = [primary];
  if (props.city && props.city !== primary) parts.push(props.city);
  if (props.county && props.county !== primary && props.county !== props.city) parts.push(props.county);
  if (props.state && props.state !== primary) parts.push(props.state);
  if (props.country) parts.push(props.country);

  const displayName = parts.join(', ');
  return {
    name: displayName,
    short_name: primary,
    display_name: displayName,
    state: props.state || '',
    district: props.county || props.city || '',
    road: props.street ? `${props.street}, ${primary}` : `${primary} Highway Corridor`,
    lat: Number(lat.toFixed(6)),
    lon: Number(lon.toFixed(6)),
    source: 'photon'
  };
}

function buildNominatimResult(item) {
  const lat = Number(item?.lat);
  const lon = Number(item?.lon);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
  const addr = item?.address || {};
  const primary =
    item?.name ||
    addr.city ||
    addr.town ||
    addr.village ||
    addr.suburb ||
    addr.county ||
    addr.state_district ||
    addr.state ||
    'Location';
  const state = addr.state || addr.region || '';
  const district = addr.state_district || addr.county || addr.city || '';
  const parts = [];
  if (primary) parts.push(primary);
  if (district && district.toLowerCase() !== primary.toLowerCase()) parts.push(district);
  if (state && state.toLowerCase() !== primary.toLowerCase() && state.toLowerCase() !== district.toLowerCase()) {
    parts.push(state);
  }
  if (addr.country) parts.push(addr.country);
  const cleanName = parts.length > 0 ? parts.join(', ') : item.display_name;

  return {
    name: cleanName,
    short_name: primary,
    display_name: item.display_name || cleanName,
    state,
    district,
    road: addr.road || `${primary} Road Corridor`,
    lat: Number(lat.toFixed(6)),
    lon: Number(lon.toFixed(6)),
    source: 'nominatim'
  };
}

async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': GEO_USER_AGENT,
        'Accept-Language': 'en'
      }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Fast local exact/alias lookup (never fabricates fake coordinates!)
function localExactLookup(rawQuery) {
  const cleaned = normalizeIndianQuery(rawQuery);
  const norm = normalizeStr(cleaned);
  if (!norm) return null;

  const resolvedKey = COMMON_ALIASES[norm] || norm;
  if (INDIA_AND_WORLD_LOCATIONS[resolvedKey]) {
    return { ...INDIA_AND_WORLD_LOCATIONS[resolvedKey], source: 'local_exact' };
  }

  // Handle inputs like "Bengaluru, Karnataka" or "Sabarimala, Kerala" or "Chikkaballapur, India"
  if (cleaned.includes(',')) {
    const firstPart = normalizeStr(cleaned.split(',')[0]);
    const firstKey = COMMON_ALIASES[firstPart] || firstPart;
    const restNorm = normalizeStr(cleaned.split(',').slice(1).join(' '));
    const entry = INDIA_AND_WORLD_LOCATIONS[firstKey];
    if (entry) {
      const entryStateNorm = normalizeStr(entry.state || '');
      const stateMatches =
        !restNorm ||
        restNorm === 'india' ||
        restNorm.includes(entryStateNorm) ||
        entryStateNorm.includes(restNorm) ||
        restNorm.includes('india');
      if (stateMatches && entry.state !== 'Global') {
        return { ...entry, source: 'local_exact' };
      }
    }
  }
  return null;
}

function localSearchFallback(rawQuery, limit = 6) {
  const norm = normalizeStr(normalizeIndianQuery(rawQuery));
  if (!norm) return [];
  const aliasTarget = COMMON_ALIASES[norm];
  const seen = new Set();
  const matches = [];

  if (aliasTarget && INDIA_AND_WORLD_LOCATIONS[aliasTarget]) {
    const loc = INDIA_AND_WORLD_LOCATIONS[aliasTarget];
    seen.add(loc.name);
    matches.push({
      name: loc.name,
      short_name: loc.name.split(',')[0],
      display_name: loc.name,
      state: loc.state || '',
      district: '',
      road: loc.road,
      lat: loc.lat,
      lon: loc.lon,
      source: 'local_index'
    });
  }

  const rawLower = normalizeIndianQuery(rawQuery).toLowerCase();
  for (const [key, loc] of Object.entries(INDIA_AND_WORLD_LOCATIONS)) {
    const nKey = normalizeStr(key);
    const wordStartsMatch =
      nKey.startsWith(norm) ||
      key.toLowerCase().split(/[\s,]+/).some((w) => w.startsWith(rawLower)) ||
      loc.name.toLowerCase().split(/[\s,()/-]+/).some((w) => w.startsWith(rawLower));
    if (wordStartsMatch) {
      if (seen.has(loc.name)) continue;
      seen.add(loc.name);
      matches.push({
        name: loc.name,
        short_name: loc.name.split(',')[0],
        display_name: loc.name,
        state: loc.state || '',
        district: '',
        road: loc.road,
        lat: loc.lat,
        lon: loc.lon,
        source: 'local_index'
      });
      if (matches.length >= limit) break;
    }
  }
  return matches;
}

// Live Pan-India Location Autocomplete (Photon primary -> Nominatim fallback -> local index)
export async function searchIndiaLocations(rawQuery, limit = 6) {
  const cleaned = normalizeIndianQuery(rawQuery);
  if (cleaned.length < 2) return [];

  const cacheKey = `${cleaned.toLowerCase()}|${limit}`;
  const cached = getCached(searchCache, cacheKey);
  if (cached) return cached;

  const dedupe = (items) => {
    const seenCoords = new Set();
    const seenNames = new Set();
    const out = [];
    for (const item of items) {
      if (!item) continue;
      const cKey = `${item.lat.toFixed(3)},${item.lon.toFixed(3)}`;
      const nKey = String(item.name || '').toLowerCase();
      if (seenCoords.has(cKey) || seenNames.has(nKey)) continue;
      seenCoords.add(cKey);
      seenNames.add(nKey);
      out.push(item);
      if (out.length >= limit) break;
    }
    return out;
  };

  // 0. Check instant prefix hits in curated major Indian hubs (e.g. "sabari" -> Sabarimala)
  const localPrefix = localSearchFallback(cleaned, 3);

  // 1. Photon (optimized for fast autocomplete across all Indian states, towns, villages & shrines)
  const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(cleaned)}&limit=${limit + 4}&bbox=${INDIA_BBOX}&lang=en`;
  const photonJson = await fetchJsonWithTimeout(photonUrl, 3800);
  if (photonJson && Array.isArray(photonJson.features) && photonJson.features.length > 0) {
    const indiaOnly = photonJson.features
      .filter((f) => {
        const cc = f?.properties?.countrycode;
        return !cc || cc === 'IN';
      })
      .map(buildPhotonResult);
    const results = dedupe([...localPrefix, ...indiaOnly]);
    if (results.length > 0) {
      setCached(searchCache, cacheKey, results);
      return results;
    }
  }

  // 2. Nominatim fallback (all of India, handles PIN codes, villages, districts & addresses)
  const isPin = /^\d{6}$/.test(cleaned);
  const nomUrl = isPin
    ? `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(cleaned)}&country=India&format=jsonv2&limit=${limit}&addressdetails=1`
    : `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleaned)}&format=jsonv2&limit=${limit}&countrycodes=in&addressdetails=1`;
  const nomJson = await fetchJsonWithTimeout(nomUrl, 5000);
  if (Array.isArray(nomJson) && nomJson.length > 0) {
    const results = dedupe([...localPrefix, ...nomJson.map(buildNominatimResult)]);
    if (results.length > 0) {
      setCached(searchCache, cacheKey, results);
      return results;
    }
  }

  // 2b. India Post PIN code lookup fallback (official postal database)
  if (isPin) {
    const pinJson = await fetchJsonWithTimeout(`https://api.postalpincode.in/pincode/${cleaned}`, 4500);
    const offices = Array.isArray(pinJson) && pinJson[0]?.Status === 'Success' ? pinJson[0].PostOffice : [];
    if (offices && offices.length > 0) {
      const sample = offices[0];
      const placeQuery = `${sample.District}, ${sample.State}, India`;
      const geoNom = await fetchJsonWithTimeout(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(placeQuery)}&format=jsonv2&limit=2&countrycodes=in&addressdetails=1`,
        4500
      );
      if (Array.isArray(geoNom) && geoNom.length > 0) {
        const mapped = buildNominatimResult(geoNom[0]);
        if (mapped) {
          mapped.short_name = `${cleaned} (${sample.Name})`;
          mapped.name = `${cleaned} - ${sample.Name}, ${sample.District}, ${sample.State}, India`;
          mapped.district = sample.District;
          mapped.state = sample.State;
          mapped.source = 'indiapost_nominatim';
          setCached(searchCache, cacheKey, [mapped]);
          return [mapped];
        }
      }
    }
  }

  // 3. Local Indian hubs fallback
  const local = localSearchFallback(cleaned, limit);
  if (local.length > 0) {
    setCached(searchCache, cacheKey, local);
  }
  return local;
}

const INDIAN_STATES_MAP = {
  'andhra pradesh': 'Andhra Pradesh',
  'arunachal pradesh': 'Arunachal Pradesh',
  'assam': 'Assam',
  'bihar': 'Bihar',
  'chhattisgarh': 'Chhattisgarh',
  'goa': 'Goa',
  'gujarat': 'Gujarat',
  'haryana': 'Haryana',
  'himachal pradesh': 'Himachal Pradesh',
  'jharkhand': 'Jharkhand',
  'karnataka': 'Karnataka',
  'kerala': 'Kerala',
  'keralam': 'Kerala',
  'madhya pradesh': 'Madhya Pradesh',
  'maharashtra': 'Maharashtra',
  'manipur': 'Manipur',
  'meghalaya': 'Meghalaya',
  'mizoram': 'Mizoram',
  'nagaland': 'Nagaland',
  'odisha': 'Odisha',
  'orissa': 'Odisha',
  'punjab': 'Punjab',
  'rajasthan': 'Rajasthan',
  'sikkim': 'Sikkim',
  'tamil nadu': 'Tamil Nadu',
  'telangana': 'Telangana',
  'tripura': 'Tripura',
  'uttar pradesh': 'Uttar Pradesh',
  'uttarakhand': 'Uttarakhand',
  'west bengal': 'West Bengal',
  'delhi': 'Delhi',
  'jammu and kashmir': 'Jammu and Kashmir',
  'jammu & kashmir': 'Jammu and Kashmir',
  'ladakh': 'Ladakh',
  'puducherry': 'Puducherry',
  'pondicherry': 'Puducherry',
  'chandigarh': 'Chandigarh',
  'lakshadweep': 'Lakshadweep',
  'andaman and nicobar': 'Andaman and Nicobar',
  'dadra and nagar haveli': 'Dadra and Nagar Haveli'
};

function extractStateFromQuery(raw) {
  const lower = String(raw || '').toLowerCase();
  for (const [alias, canonical] of Object.entries(INDIAN_STATES_MAP)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(^|,|\\s)${escaped}($|,|\\s)`).test(lower)) {
      return canonical;
    }
  }
  return null;
}

function statesMatch(a, b) {
  if (!a || !b) return false;
  const na = normalizeStr(a).replace(/and/g, '');
  const nb = normalizeStr(b).replace(/and/g, '');
  return na === nb || na.includes(nb) || nb.includes(na);
}

// Synchronous helper preserved only for instant known-city lookups
export function geocodeLocation(query) {
  const raw = String(query || '').trim();
  const direct = parseDirectCoords(raw);
  if (direct) return direct;
  return localExactLookup(raw);
}

// Accurate Async All-India Geocoder:
// - Validates state qualifiers strictly (never picks a similarly named place in the wrong state)
// - Supports 6-digit Indian PIN codes
// - Detects ambiguous multi-state results and returns { ambiguous: true, candidates } so user chooses explicitly
// - Returns null when unresolved (NEVER fabricates fake coords!)
export async function geocodeLocationAsync(query, coordsOverride = null) {
  const raw = String(query || '').trim();

  // 0. User explicitly selected an exact suggestion from the dropdown
  if (
    coordsOverride &&
    typeof coordsOverride.lat === 'number' &&
    typeof coordsOverride.lon === 'number' &&
    !Number.isNaN(coordsOverride.lat) &&
    !Number.isNaN(coordsOverride.lon) &&
    Math.abs(coordsOverride.lat) <= 90 &&
    Math.abs(coordsOverride.lon) <= 180
  ) {
    return {
      name: coordsOverride.name || raw || `Location [${coordsOverride.lat.toFixed(4)}, ${coordsOverride.lon.toFixed(4)}]`,
      short_name: coordsOverride.short_name || String(coordsOverride.name || raw).split(',')[0],
      road: coordsOverride.road || `${raw || 'Selected Location'} Corridor`,
      state: coordsOverride.state || 'India',
      district: coordsOverride.district || '',
      lat: Number(coordsOverride.lat.toFixed(6)),
      lon: Number(coordsOverride.lon.toFixed(6)),
      source: 'selected'
    };
  }

  if (!raw) return null;

  // 1. Direct numeric coordinates (e.g. "9.4366, 77.0804")
  const direct = parseDirectCoords(raw);
  if (direct) return direct;

  const cleaned = normalizeIndianQuery(raw);
  const requestedState = extractStateFromQuery(cleaned);
  const cacheKey = cleaned.toLowerCase();
  const cached = getCached(geocodeCache, cacheKey);
  if (cached) return cached;

  // 2. PIN code lookup (6 digits)
  if (/^\d{6}$/.test(cleaned)) {
    const pinResults = await searchIndiaLocations(cleaned, 3);
    if (pinResults.length > 0) {
      setCached(geocodeCache, cacheKey, pinResults[0]);
      return pinResults[0];
    }
    return null;
  }

  // 3. Instant exact match for well-known Indian cities/hubs (respecting requestedState!)
  const localExact = localExactLookup(cleaned);
  if (
    localExact &&
    (!requestedState || statesMatch(localExact.state, requestedState)) &&
    !/\b(road|street|rd|lane|sector|phase|colony|layout|temple|station|bus|hospital|college|university|school|mall|hotel|airport)\b/i.test(cleaned)
  ) {
    setCached(geocodeCache, cacheKey, localExact);
    return localExact;
  }

  // 4. Live OpenStreetMap Nominatim (India-scoped, strict state matching)
  const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleaned)}&format=jsonv2&limit=6&countrycodes=in&addressdetails=1`;
  const nomJson = await fetchJsonWithTimeout(nomUrl, 5500);
  if (Array.isArray(nomJson) && nomJson.length > 0) {
    let candidates = nomJson.map(buildNominatimResult).filter(Boolean);
    if (requestedState) {
      const stateFiltered = candidates.filter((c) => statesMatch(c.state, requestedState));
      if (stateFiltered.length > 0) {
        candidates = stateFiltered;
      } else {
        // Retry with base name + canonical state, never return wrong state
        const basePart = cleaned.split(',')[0].trim();
        const retryUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`${basePart}, ${requestedState}`)}&format=jsonv2&limit=5&countrycodes=in&addressdetails=1`;
        const retryJson = await fetchJsonWithTimeout(retryUrl, 4500);
        const retryCandidates = Array.isArray(retryJson)
          ? retryJson.map(buildNominatimResult).filter((c) => c && statesMatch(c.state, requestedState))
          : [];
        if (retryCandidates.length > 0) {
          candidates = retryCandidates;
        } else {
          return null;
        }
      }
    }

    if (candidates.length > 0) {
      // Check for true cross-state ambiguity when no state qualifier was given
      const uniqueStates = [...new Set(candidates.map((c) => c.state).filter(Boolean))];
      const queryMatchesTopExactly =
        normalizeStr(candidates[0].short_name) === normalizeStr(cleaned.split(',')[0]);
      if (!requestedState && uniqueStates.length >= 2 && !queryMatchesTopExactly && candidates.length >= 2) {
        // Only treat as ambiguous if top results are genuinely different towns/states with close importance
        const topImp = Number(nomJson[0]?.importance || 0);
        const secondImp = Number(nomJson[1]?.importance || 0);
        if (secondImp > 0.15 && topImp - secondImp < 0.25) {
          return {
            ambiguous: true,
            query: raw,
            candidates: candidates.slice(0, 5)
          };
        }
      }

      const best = candidates[0];
      setCached(geocodeCache, cacheKey, best);
      return best;
    }
  }

  // 5. Live Photon (Komoot) India-scoped fallback (strict state filtering!)
  const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(cleaned)}&limit=6&bbox=${INDIA_BBOX}&lang=en`;
  const photonJson = await fetchJsonWithTimeout(photonUrl, 4500);
  if (photonJson && Array.isArray(photonJson.features) && photonJson.features.length > 0) {
    let pCandidates = photonJson.features
      .filter((f) => !f?.properties?.countrycode || f.properties.countrycode === 'IN')
      .map(buildPhotonResult)
      .filter(Boolean);
    if (requestedState) {
      pCandidates = pCandidates.filter((c) => statesMatch(c.state, requestedState));
    }
    if (pCandidates.length > 0) {
      setCached(geocodeCache, cacheKey, pCandidates[0]);
      return pCandidates[0];
    }
  }

  // 6. Fallback to local exact match if network failed
  if (localExact && (!requestedState || statesMatch(localExact.state, requestedState))) {
    return localExact;
  }

  // 7. Strict fuzzy match ONLY for minor typos in local hubs (respecting state!)
  const norm = normalizeStr(cleaned.split(',')[0]);
  let bestMatch = null;
  let bestRatio = 0;
  for (const [key, loc] of Object.entries(INDIA_AND_WORLD_LOCATIONS)) {
    if (requestedState && !statesMatch(loc.state, requestedState)) continue;
    const nKey = normalizeStr(key);
    const dist = levenshteinDistance(norm, nKey);
    const maxLen = Math.max(norm.length, nKey.length);
    const ratio = 1 - dist / maxLen;
    if (ratio > bestRatio && ratio >= 0.84 && dist <= 2) {
      bestRatio = ratio;
      bestMatch = { ...loc, source: 'local_fuzzy' };
    }
  }
  if (bestMatch) return bestMatch;

  return null;
}

const POI_CATEGORY_QUERIES = {
  hospital: 'hospital',
  fuel: 'fuel',
  restaurant: 'restaurant',
  hotel: 'hotel',
  college: 'college',
  airport: 'airport',
  railway_station: 'railway station',
  bus_station: 'bus station',
  temple: 'temple',
  tourist: 'tourist attraction',
  atm: 'atm'
};

const poiCache = new Map();

// Live Pan-India Public Places / POI Search (Nominatim India-scoped bounded search)
export async function searchIndiaPlaces({ query = '', category = '', near = '', lat = null, lon = null, radiusKm = 25, limit = 12 }) {
  const catTerm = POI_CATEGORY_QUERIES[category] || '';
  const rawSearch = [query, catTerm].filter(Boolean).join(' ').trim();
  if (!rawSearch) return { anchor: null, places: [] };

  let anchorLat = Number.isFinite(Number(lat)) && lat !== null ? Number(lat) : null;
  let anchorLon = Number.isFinite(Number(lon)) && lon !== null ? Number(lon) : null;
  let anchorName = near || '';
  let isStateLevel = false;

  if (anchorLat === null || anchorLon === null) {
    if (near && near.trim()) {
      const geo = await geocodeLocationAsync(near.trim());
      if (geo && !geo.ambiguous) {
        anchorLat = geo.lat;
        anchorLon = geo.lon;
        anchorName = geo.name;
        const lowerNear = near.trim().toLowerCase();
        isStateLevel = Boolean(INDIAN_STATES_MAP[lowerNear]);
      }
    }
  }

  const cacheKey = `${rawSearch.toLowerCase()}|${anchorName.toLowerCase()}|${anchorLat?.toFixed(2) ?? ''}|${anchorLon?.toFixed(2) ?? ''}|${limit}`;
  const cached = getCached(poiCache, cacheKey);
  if (cached) return cached;

  let nomUrl = '';
  if (anchorLat !== null && anchorLon !== null && !isStateLevel) {
    const latDelta = Math.max(0.08, Math.min(0.65, radiusKm / 111.0));
    const lonDelta = latDelta / Math.max(0.3, Math.cos((anchorLat * Math.PI) / 180));
    const left = (anchorLon - lonDelta).toFixed(4);
    const right = (anchorLon + lonDelta).toFixed(4);
    const top = (anchorLat + latDelta).toFixed(4);
    const bottom = (anchorLat - latDelta).toFixed(4);
    nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(rawSearch)}&format=jsonv2&limit=${limit}&countrycodes=in&viewbox=${left},${top},${right},${bottom}&bounded=1&addressdetails=1`;
  } else {
    const combinedQ = near ? `${rawSearch} in ${normalizeIndianQuery(near)}` : rawSearch;
    nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(combinedQ)}&format=jsonv2&limit=${limit}&countrycodes=in&addressdetails=1`;
  }

  let rawResults = await fetchJsonWithTimeout(nomUrl, 6000);
  // If bounded search yielded 0 (e.g. Sabarimala hill forest hotels slightly farther away), widen search radius once
  if ((!Array.isArray(rawResults) || rawResults.length === 0) && anchorLat !== null && anchorLon !== null) {
    const wideUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`${rawSearch} near ${anchorName.split(',')[0]}`)}&format=jsonv2&limit=${limit}&countrycodes=in&addressdetails=1`;
    rawResults = await fetchJsonWithTimeout(wideUrl, 6000);
  }

  const seen = new Set();
  const places = [];
  if (Array.isArray(rawResults)) {
    for (const item of rawResults) {
      const pLat = Number(item?.lat);
      const pLon = Number(item?.lon);
      if (Number.isNaN(pLat) || Number.isNaN(pLon)) continue;
      const addr = item.address || {};
      const title = item.name || item.display_name?.split(',')[0] || rawSearch;
      const dKey = `${title.toLowerCase()}|${pLat.toFixed(3)},${pLon.toFixed(3)}`;
      if (seen.has(dKey)) continue;
      seen.add(dKey);

      const distKm =
        anchorLat !== null && anchorLon !== null
          ? Number(haversineDistance(anchorLat, anchorLon, pLat, pLon).toFixed(1))
          : null;

      places.push({
        id: String(item.osm_id || `${pLat}-${pLon}`),
        name: title,
        category: item.type || item.category || category || 'place',
        address: item.display_name || title,
        district: addr.state_district || addr.county || addr.city || '',
        state: addr.state || '',
        lat: Number(pLat.toFixed(6)),
        lon: Number(pLon.toFixed(6)),
        distance_km: distKm
      });
    }
  }

  if (anchorLat !== null && anchorLon !== null) {
    places.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999));
  }

  const payload = {
    anchor:
      anchorLat !== null && anchorLon !== null
        ? { name: anchorName || 'Selected Area', lat: anchorLat, lon: anchorLon }
        : null,
    places
  };
  if (places.length > 0) {
    setCached(poiCache, cacheKey, payload);
  }
  return payload;
}

export function reverseGeocodeLocation(lat, lon) {
  let closest = null;
  let minDist = Infinity;
  for (const [, val] of Object.entries(INDIA_AND_WORLD_LOCATIONS)) {
    const d = haversineDistance(lat, lon, val.lat, val.lon);
    if (d < minDist) {
      minDist = d;
      closest = val;
    }
  }

  if (minDist < 45.0 && closest) {
    return {
      latitude: Number(lat.toFixed(5)),
      longitude: Number(lon.toFixed(5)),
      location_name: `${closest.name}`,
      road_name: `${closest.road} (${minDist.toFixed(1)} km from center)`,
      road_type: 'National Highway',
      road_capacity: 4500,
      free_flow_speed: 95.0,
      corridor_id: 'CORR_01'
    };
  }

  const isIndia = lat >= 6.5 && lat <= 37.5 && lon >= 68.0 && lon <= 97.5;
  return {
    latitude: Number(lat.toFixed(5)),
    longitude: Number(lon.toFixed(5)),
    location_name: `${isIndia ? 'India' : 'Location'} [${lat.toFixed(3)}° N, ${lon.toFixed(3)}° E]`,
    road_name: isIndia ? 'Road Network (Offline Estimate)' : 'Regional Road Network',
    road_type: 'Regional Road',
    road_capacity: 3800,
    free_flow_speed: 85.0,
    corridor_id: 'CORR_OFFLINE'
  };
}

// Live Pan-India Reverse Geocoding using Nominatim (cached, with local fallback)
export async function reverseGeocodeLocationAsync(lat, lon) {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = getCached(reverseCache, key);
  if (cached) return cached;

  const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=jsonv2&addressdetails=1`;
  const data = await fetchJsonWithTimeout(url, 4500);
  if (data && data.address) {
    const a = data.address;
    const place = a.village || a.town || a.city || a.suburb || a.county || a.state_district || a.state || 'India';
    const state = a.state || a.region || '';
    const district = a.state_district || a.county || '';
    const parts = [place];
    if (district && district.toLowerCase() !== place.toLowerCase()) parts.push(district);
    if (state && state.toLowerCase() !== place.toLowerCase()) parts.push(state);
    if (a.country) parts.push(a.country);

    const result = {
      latitude: Number(lat.toFixed(5)),
      longitude: Number(lon.toFixed(5)),
      location_name: parts.join(', '),
      road_name: a.road || a.neighbourhood || a.suburb || `${place} Road Network`,
      road_type: a.road && /NH\s*\d+|expressway|highway/i.test(a.road) ? 'National Highway' : 'Regional Road Corridor',
      road_capacity: 4200,
      free_flow_speed: 85.0,
      corridor_id: 'CORR_LIVE'
    };
    setCached(reverseCache, key, result);
    return result;
  }

  return reverseGeocodeLocation(lat, lon);
}

// Downsample very long cross-India polylines smoothly while keeping endpoints exact
export function downsampleCoords(coords, maxPoints = 900) {
  if (!Array.isArray(coords) || coords.length <= maxPoints) return coords || [];
  const step = (coords.length - 1) / (maxPoints - 1);
  const out = [];
  for (let i = 0; i < maxPoints - 1; i++) {
    out.push(coords[Math.round(i * step)]);
  }
  out.push(coords[coords.length - 1]);
  return out;
}

// Format OSRM step maneuver into clear English turn-by-turn instruction
function formatStepInstruction(step) {
  const m = step?.maneuver || {};
  const type = m.type || 'continue';
  const mod = m.modifier ? ` ${m.modifier}` : '';
  const roadLabel = [step?.ref, step?.name].filter(Boolean).join(' / ');
  const onto = roadLabel ? ` onto ${roadLabel}` : '';

  switch (type) {
    case 'depart':
      return `Head${mod}${roadLabel ? ` on ${roadLabel}` : ''}`.trim();
    case 'arrive':
      return 'Arrive at destination';
    case 'turn':
      return `Turn${mod}${onto}`;
    case 'new name':
      return `Continue${onto}`;
    case 'merge':
      return `Merge${mod}${onto}`;
    case 'on ramp':
      return `Take ramp${mod}${onto}`;
    case 'off ramp':
      return `Take exit${mod}${onto}`;
    case 'fork':
      return `Keep${mod} at fork${onto}`;
    case 'roundabout':
    case 'rotary':
      return `Enter roundabout${m.exit ? `, take exit ${m.exit}` : ''}${onto}`;
    case 'end of road':
      return `At end of road, turn${mod}${onto}`;
    default:
      return `Continue${mod}${onto}`;
  }
}

function extractHighways(steps) {
  const hw = new Set();
  for (const s of steps || []) {
    if (s.ref) {
      String(s.ref)
        .split(/[;,]/)
        .map((r) => r.trim())
        .filter((r) => /^(NH|SH|NE|AH|MDR)\s*[-]?\s*\d+/i.test(r))
        .forEach((r) => hw.add(r.toUpperCase()));
    }
    if (s.name && /\b(NH|SH|NE)\s*-?\s*\d+|Expressway|Highway\b/i.test(s.name)) {
      hw.add(s.name.trim());
    }
    if (hw.size >= 8) break;
  }
  return [...hw];
}

function parseOsrmRoutes(data, mode, providerName) {
  if (!data || data.code !== 'Ok' || !Array.isArray(data.routes) || data.routes.length === 0) {
    return [];
  }

  const mapped = data.routes.slice(0, 3).map((r, idx) => {
    const distKm = Number((r.distance / 1000.0).toFixed(1));
    const durationMin = Number((r.duration / 60.0).toFixed(1));
    const avgSpeed = distKm > 0 && durationMin > 0 ? Number((distKm / (durationMin / 60.0)).toFixed(1)) : 0;
    const rawSteps = r.legs?.[0]?.steps || [];
    const steps = rawSteps.map((s) => ({
      instruction: formatStepInstruction(s),
      road_name: s.name || '',
      highway_ref: s.ref || '',
      distance_m: Math.round(s.distance || 0),
      duration_s: Math.round(s.duration || 0),
      maneuver_type: s.maneuver?.type || 'continue',
      modifier: s.maneuver?.modifier || '',
      location: s.maneuver?.location || null
    }));
    const highways = extractHighways(rawSteps);
    const viaLabel = highways.length > 0 ? `via ${highways.slice(0, 3).join(', ')}` : r.legs?.[0]?.summary ? `via ${r.legs[0].summary}` : '';

    return {
      route_id: `route_${idx + 1}`,
      route_name: idx === 0
        ? `Route 1${viaLabel ? ` (${viaLabel})` : ' — Primary Road Route'}`
        : `Route ${idx + 1}${viaLabel ? ` (${viaLabel})` : ' — Alternative Route'}`,
      route_type: mode === 'walking' ? 'Walking Path' : mode === 'motorcycle' ? 'Two-Wheeler / Bike Route' : (highways.some((h) => h.startsWith('NH')) ? 'National Highway' : 'Road Corridor'),
      distance_km: distKm,
      baseline_duration_minutes: durationMin,
      baseline_speed_kmh: avgSpeed,
      highways,
      steps,
      transport_mode: mode,
      coordinates: downsampleCoords(r.geometry?.coordinates || [], 900),
      routing_source: providerName
    };
  });

  // Tag Fastest and Shortest truthfully when multiple real routes exist
  const fastest = [...mapped].sort((a, b) => a.baseline_duration_minutes - b.baseline_duration_minutes)[0];
  const shortest = [...mapped].sort((a, b) => a.distance_km - b.distance_km)[0];
  mapped.forEach((r) => {
    r.is_fastest = r.route_id === fastest.route_id;
    r.is_shortest = r.route_id === shortest.route_id;
  });

  return mapped;
}

// Fetch REAL road routes across India (ZERO fabricated fallback routes or invented distances!)
// Supports optional GRAPHHOPPER_API_KEY env var on server, else FOSSGIS OSRM (car/bike/foot) + router.project-osrm.org (car backup).
export async function fetchLiveRoutes(startGeo, destGeo, mode = 'car') {
  const normalizedMode = mode === 'walking' ? 'walking' : mode === 'motorcycle' || mode === 'bike' ? 'motorcycle' : 'car';

  // Optional production GraphHopper key (read server-side only, never exposed to client)
  if (process.env.GRAPHHOPPER_API_KEY) {
    const ghProfile = normalizedMode === 'walking' ? 'foot' : normalizedMode === 'motorcycle' ? 'bike' : 'car';
    const ghUrl = `https://graphhopper.com/api/1/route?point=${startGeo.lat},${startGeo.lon}&point=${destGeo.lat},${destGeo.lon}&profile=${ghProfile}&points_encoded=false&algorithm=alternative_route&instructions=true&key=${encodeURIComponent(process.env.GRAPHHOPPER_API_KEY)}`;
    const ghData = await fetchJsonWithTimeout(ghUrl, 10000);
    if (ghData && Array.isArray(ghData.paths) && ghData.paths.length > 0) {
      const ghRoutes = ghData.paths.slice(0, 3).map((p, idx) => {
        const distKm = Number((p.distance / 1000.0).toFixed(1));
        const durationMin = Number((p.time / 60000.0).toFixed(1));
        return {
          route_id: `route_${idx + 1}`,
          route_name: idx === 0 ? 'Route 1 — GraphHopper Primary' : `Route ${idx + 1} — GraphHopper Alternate`,
          route_type: normalizedMode === 'walking' ? 'Walking Path' : normalizedMode === 'motorcycle' ? 'Two-Wheeler / Bike' : 'Highway Route',
          distance_km: distKm,
          baseline_duration_minutes: durationMin,
          baseline_speed_kmh: durationMin > 0 ? Number((distKm / (durationMin / 60.0)).toFixed(1)) : 0,
          highways: [],
          steps: (p.instructions || []).map((ins) => ({
            instruction: ins.text || 'Continue',
            road_name: ins.street_name || '',
            highway_ref: '',
            distance_m: Math.round(ins.distance || 0),
            duration_s: Math.round((ins.time || 0) / 1000),
            maneuver_type: 'turn',
            modifier: '',
            location: null
          })),
          transport_mode: normalizedMode,
          coordinates: downsampleCoords(p.points?.coordinates || [], 900),
          routing_source: 'graphhopper_live'
        };
      });
      const fastest = [...ghRoutes].sort((a, b) => a.baseline_duration_minutes - b.baseline_duration_minutes)[0];
      const shortest = [...ghRoutes].sort((a, b) => a.distance_km - b.distance_km)[0];
      ghRoutes.forEach((r) => {
        r.is_fastest = r.route_id === fastest.route_id;
        r.is_shortest = r.route_id === shortest.route_id;
      });
      return ghRoutes;
    }
  }

  const coordsPair = `${startGeo.lon},${startGeo.lat};${destGeo.lon},${destGeo.lat}`;
  const endpoints =
    normalizedMode === 'walking'
      ? [{ name: 'osm_foot_live', url: `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${coordsPair}?overview=full&geometries=geojson&alternatives=true&steps=true` }]
      : normalizedMode === 'motorcycle'
      ? [{ name: 'osm_bike_live', url: `https://routing.openstreetmap.de/routed-bike/route/v1/driving/${coordsPair}?overview=full&geometries=geojson&alternatives=true&steps=true` }]
      : [
          { name: 'osm_car_live', url: `https://routing.openstreetmap.de/routed-car/route/v1/driving/${coordsPair}?overview=full&geometries=geojson&alternatives=true&steps=true` },
          { name: 'osrm_car_live', url: `https://router.project-osrm.org/route/v1/driving/${coordsPair}?overview=full&geometries=geojson&alternatives=true&steps=true` }
        ];

  for (const ep of endpoints) {
    const data = await fetchJsonWithTimeout(ep.url, 12000);
    const parsed = parseOsrmRoutes(data, normalizedMode, ep.name);
    if (parsed.length > 0) {
      return parsed;
    }
  }

  // Never return fake distances, fake travel times, or fabricated straight-arc lines!
  return [];
}

// Preserved solely for backwards export compatibility (not used in real routing)
export function generateCurvedWaypoints(start, end) {
  return [[start.lon, start.lat], [end.lon, end.lat]];
}
