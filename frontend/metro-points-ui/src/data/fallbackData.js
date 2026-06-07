export const fallbackStations = [
  { station_id: 'R11', station_name: '中山站', station_key: '中山', lat: 25.0527, lon: 121.52 },
  { station_id: 'R10', station_name: '台北車站', station_key: '台北車站', lat: 25.0478, lon: 121.517 },
  { station_id: 'G06', station_name: '公館站', station_key: '公館', lat: 25.0145, lon: 121.534 },
  { station_id: 'BL15', station_name: '市政府站', station_key: '市政府', lat: 25.0408, lon: 121.565 },
  { station_id: 'BL14', station_name: '忠孝復興站', station_key: '忠孝復興', lat: 25.0418, lon: 121.5435 },
  { station_id: 'BL10', station_name: '西門站', station_key: '西門', lat: 25.042, lon: 121.508 },
  { station_id: 'BR10', station_name: '南京復興站', station_key: '南京復興', lat: 25.0518, lon: 121.544 },
  { station_id: 'O08', station_name: '松江南京站', station_key: '松江南京', lat: 25.052, lon: 121.532 },
  { station_id: 'R16', station_name: '大安站', station_key: '大安', lat: 25.033, lon: 121.5435 }
];

export const fallbackOffers = [
  {
    id: 1,
    store_name: '中山麵包坊',
    station_name: '中山站',
    item_name: '晚間麵包組',
    category: '麵包',
    original_price: 120,
    discount_price: 80,
    metro_points: 30,
    pickup_start: '18:30',
    pickup_end: '21:00',
    remaining: 5,
    distance_m: 220,
    expire_level: 4,
    score: 103,
    reasons: ['位於起點站附近', '捷運點足夠折抵', '領取時間符合', '剩餘名額有限', '商品即將出清']
  },
  {
    id: 2,
    store_name: '北車便當',
    station_name: '台北車站',
    item_name: '晚間餐盒',
    category: '餐盒',
    original_price: 110,
    discount_price: 75,
    metro_points: 50,
    pickup_start: '18:00',
    pickup_end: '20:00',
    remaining: 3,
    distance_m: 300,
    expire_level: 5,
    score: 120,
    reasons: ['位於目的站附近', '捷運點足夠折抵', '領取時間符合', '剩餘數量少，建議優先領取', '商品即將出清']
  },
  {
    id: 7,
    store_name: '南京復興烘焙',
    station_name: '南京復興站',
    item_name: '出清麵包袋',
    category: '麵包',
    original_price: 100,
    discount_price: 65,
    metro_points: 30,
    pickup_start: '20:00',
    pickup_end: '22:00',
    remaining: 2,
    distance_m: 90,
    expire_level: 5,
    score: 108,
    reasons: ['距離捷運站 200 公尺內', '剩餘數量少，建議優先領取', '商品即將出清']
  },
  {
    id: 10,
    store_name: '松江南京茶飲',
    station_name: '松江南京站',
    item_name: '第二杯半價券',
    category: '飲料',
    original_price: 70,
    discount_price: 50,
    metro_points: 20,
    pickup_start: '16:00',
    pickup_end: '21:00',
    remaining: 12,
    distance_m: 180,
    expire_level: 1,
    score: 82,
    reasons: ['位於沿線站點', '捷運點足夠折抵', '領取時間符合', '距離捷運站 200 公尺內']
  }
];

export const fallbackRoute = {
  line_id: 'R',
  line_name: '淡水信義線',
  transfer_required: false,
  stations: ['中山站', '台北車站']
};
