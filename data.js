// ==================== 大宗商品产区数据 ====================
// 中国主要大宗商品产区坐标与信息

const COMMODITY_DATA = {
    agriculture: [
        {
            id: 'soybean',
            name: '大豆',
            icon: '🌱',
            category: 'agriculture',
            regions: [
                { name: '黑龙江黑河', lat: 50.25, lng: 127.49, production: '占全国产量约12%', area: '黑河市' },
                { name: '黑龙江齐齐哈尔', lat: 47.35, lng: 123.92, production: '占全国产量约10%', area: '齐齐哈尔市' },
                { name: '内蒙古呼伦贝尔', lat: 49.21, lng: 119.77, production: '占全国产量约8%', area: '呼伦贝尔市' },
                { name: '吉林长春', lat: 43.88, lng: 125.32, production: '占全国产量约6%', area: '长春市' },
            ]
        },
        {
            id: 'corn',
            name: '玉米',
            icon: '🌽',
            category: 'agriculture',
            regions: [
                { name: '吉林四平', lat: 43.17, lng: 124.37, production: '黄金玉米带核心区', area: '四平市' },
                { name: '山东潍坊', lat: 36.71, lng: 119.16, production: '华北玉米主产区', area: '潍坊市' },
                { name: '河南周口', lat: 33.62, lng: 114.70, production: '黄淮海玉米区', area: '周口市' },
                { name: '黑龙江绥化', lat: 46.63, lng: 126.97, production: '东北玉米主产区', area: '绥化市' },
                { name: '内蒙古通辽', lat: 43.62, lng: 122.27, production: '科尔沁玉米区', area: '通辽市' },
            ]
        },
        {
            id: 'wheat',
            name: '小麦',
            icon: '🌾',
            category: 'agriculture',
            regions: [
                { name: '河南周口', lat: 33.62, lng: 114.70, production: '全国最大小麦产区', area: '周口市' },
                { name: '山东菏泽', lat: 35.23, lng: 115.48, production: '华北冬小麦主产区', area: '菏泽市' },
                { name: '河北石家庄', lat: 38.04, lng: 114.51, production: '冀中小麦产区', area: '石家庄市' },
                { name: '安徽亳州', lat: 33.88, lng: 115.78, production: '黄淮小麦产区', area: '亳州市' },
            ]
        },
        {
            id: 'rice',
            name: '水稻',
            icon: '🍚',
            category: 'agriculture',
            regions: [
                { name: '湖南常德', lat: 29.04, lng: 111.69, production: '洞庭湖水稻区', area: '常德市' },
                { name: '江西南昌', lat: 28.68, lng: 115.86, production: '鄱阳湖水稻区', area: '南昌市' },
                { name: '江苏盐城', lat: 33.35, lng: 120.16, production: '江淮水稻主产区', area: '盐城市' },
                { name: '黑龙江哈尔滨', lat: 45.80, lng: 126.53, production: '东北优质粳稻区', area: '哈尔滨市' },
            ]
        },
        {
            id: 'cotton',
            name: '棉花',
            icon: '☁️',
            category: 'agriculture',
            regions: [
                { name: '新疆阿克苏', lat: 41.17, lng: 80.26, production: '新疆棉花核心产区', area: '阿克苏地区' },
                { name: '新疆喀什', lat: 39.47, lng: 75.99, production: '南疆棉花主产区', area: '喀什地区' },
                { name: '新疆石河子', lat: 44.30, lng: 86.04, production: '北疆棉花主产区', area: '石河子市' },
            ]
        },
        {
            id: 'sugarcane',
            name: '甘蔗',
            icon: '🎋',
            category: 'agriculture',
            regions: [
                { name: '广西崇左', lat: 22.38, lng: 107.36, production: '中国糖都', area: '崇左市' },
                { name: '云南德宏', lat: 24.43, lng: 98.58, production: '云南甘蔗主产区', area: '德宏州' },
                { name: '广西南宁', lat: 22.82, lng: 108.36, production: '广西甘蔗产区', area: '南宁市' },
            ]
        },
        {
            id: 'rubber',
            name: '天然橡胶',
            icon: '🪴',
            category: 'agriculture',
            regions: [
                { name: '海南儋州', lat: 19.52, lng: 109.58, production: '海南橡胶主产区', area: '儋州市' },
                { name: '云南西双版纳', lat: 21.98, lng: 100.77, production: '云南橡胶主产区', area: '西双版纳' },
            ]
        },
    ],
    energy: [
        {
            id: 'coal',
            name: '煤炭',
            icon: '⛏️',
            category: 'energy',
            regions: [
                { name: '山西大同', lat: 40.08, lng: 113.30, production: '中国煤都', area: '大同市' },
                { name: '陕西榆林', lat: 38.29, lng: 109.73, production: '陕北煤炭基地', area: '榆林市' },
                { name: '内蒙古鄂尔多斯', lat: 39.61, lng: 109.78, production: '全国最大产煤市', area: '鄂尔多斯市' },
            ]
        },
        {
            id: 'oil',
            name: '石油',
            icon: '🛢️',
            category: 'energy',
            regions: [
                { name: '黑龙江大庆', lat: 46.59, lng: 125.01, production: '中国最大油田', area: '大庆市' },
                { name: '山东东营', lat: 37.43, lng: 118.67, production: '胜利油田所在地', area: '东营市' },
                { name: '新疆克拉玛依', lat: 45.58, lng: 84.88, production: '西北石油重镇', area: '克拉玛依市' },
            ]
        },
        {
            id: 'natural_gas',
            name: '天然气',
            icon: '🔥',
            category: 'energy',
            regions: [
                { name: '四川达州', lat: 31.21, lng: 107.47, production: '川东北气田', area: '达州市' },
                { name: '新疆塔里木', lat: 41.57, lng: 84.43, production: '塔里木气田', area: '塔里木盆地' },
                { name: '重庆涪陵', lat: 29.70, lng: 107.38, production: '涪陵页岩气田', area: '涪陵区' },
            ]
        },
    ],
    metal: [
        {
            id: 'iron_ore',
            name: '铁矿石',
            icon: '🪨',
            category: 'metal',
            regions: [
                { name: '河北唐山', lat: 39.63, lng: 118.18, production: '全国最大钢铁基地', area: '唐山市' },
                { name: '辽宁鞍山', lat: 41.11, lng: 122.99, production: '鞍钢所在地', area: '鞍山市' },
                { name: '四川攀枝花', lat: 26.58, lng: 101.72, production: '钒钛磁铁矿区', area: '攀枝花市' },
            ]
        },
        {
            id: 'copper',
            name: '铜',
            icon: '🔶',
            category: 'metal',
            regions: [
                { name: '江西德兴', lat: 28.95, lng: 117.59, production: '亚洲最大铜矿', area: '德兴市' },
                { name: '云南红河', lat: 23.36, lng: 103.39, production: '云南铜产地', area: '红河州' },
                { name: '安徽铜陵', lat: 30.93, lng: 117.81, production: '古铜都', area: '铜陵市' },
            ]
        },
        {
            id: 'aluminum',
            name: '铝',
            icon: '🪶',
            category: 'metal',
            regions: [
                { name: '山东聊城', lat: 36.46, lng: 115.98, production: '铝加工基地', area: '聊城市' },
                { name: '河南郑州', lat: 34.75, lng: 113.63, production: '铝工业基地', area: '郑州市' },
                { name: '广西百色', lat: 23.90, lng: 106.62, production: '铝土矿资源区', area: '百色市' },
            ]
        },
    ]
};

// 气象预警阈值
const ALERT_THRESHOLDS = {
    temperature: { high: 38, low: -15 },
    rainfall: { heavy: 50, extreme: 100 },
    wind: { strong: 30, extreme: 50 },
};

// 天气图标映射 (Open-Meteo WMO codes)
const WMO_WEATHER_CODES = {
    0: { icon: '☀️', desc: '晴天' },
    1: { icon: '🌤️', desc: '大部晴朗' },
    2: { icon: '⛅', desc: '多云' },
    3: { icon: '☁️', desc: '阴天' },
    45: { icon: '🌫️', desc: '雾' },
    48: { icon: '🌫️', desc: '雾凇' },
    51: { icon: '🌦️', desc: '小毛毛雨' },
    53: { icon: '🌦️', desc: '毛毛雨' },
    55: { icon: '🌧️', desc: '大毛毛雨' },
    61: { icon: '🌦️', desc: '小雨' },
    63: { icon: '🌧️', desc: '中雨' },
    65: { icon: '🌧️', desc: '大雨' },
    71: { icon: '🌨️', desc: '小雪' },
    73: { icon: '🌨️', desc: '中雪' },
    75: { icon: '❄️', desc: '大雪' },
    77: { icon: '🌨️', desc: '雪粒' },
    80: { icon: '🌦️', desc: '阵雨' },
    81: { icon: '🌧️', desc: '中阵雨' },
    82: { icon: '⛈️', desc: '大阵雨' },
    85: { icon: '🌨️', desc: '小阵雪' },
    86: { icon: '❄️', desc: '大阵雪' },
    95: { icon: '⛈️', desc: '雷暴' },
    96: { icon: '⛈️', desc: '雷暴+冰雹' },
    99: { icon: '⛈️', desc: '强雷暴+冰雹' },
};
