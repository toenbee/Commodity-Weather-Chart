// ==================== 全局状态 ====================
const STATE = {
    activeCommodity: null,
    activeRegion: null,
    weatherCache: {},      // { lat_lng: weatherData }
    markers: {},            // { regionId: LeafletMarker }
    temperatureChart: null,
    precipitationChart: null,
    comparedRegions: [],    // 对比的产区列表
};

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    renderCommodityList();
    fetchAllWeatherData();
    setInterval(fetchAllWeatherData, 30 * 60 * 1000); // 每30分钟自动刷新
});

// ==================== 地图初始化 ====================
let map;

function initMap() {
    map = L.map('map', {
        center: [35.8, 108.5],
        zoom: 5,
        zoomControl: true,
        minZoom: 3,
        maxZoom: 12,
    });

    // 底图 - 使用深色风格
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19,
    }).addTo(map);

    // 添加中国范围参考
    L.rectangle([[18, 73], [54, 135]], {
        color: '#334155',
        weight: 1,
        fillOpacity: 0,
        dashArray: '5, 5',
    }).addTo(map);

    updateDataTime();
}

function zoomToChina() {
    map.setView([35.8, 108.5], 5, { animate: true });
}

// ==================== 商品列表渲染 ====================
function renderCommodityList(filterText = '') {
    const agricultureList = document.getElementById('agricultureList');
    const energyList = document.getElementById('energyList');
    const metalList = document.getElementById('metalList');

    const renderCategory = (category, container) => {
        container.innerHTML = '';
        COMMODITY_DATA[category].forEach(commodity => {
            if (filterText && !commodity.name.includes(filterText) && !commodity.id.includes(filterText.toLowerCase())) {
                return;
            }
            const hasAlerts = checkCommodityAlerts(commodity);
            const alertClass = hasAlerts === 'danger' ? 'danger' : hasAlerts === 'warning' ? 'warning' : 'normal';

            const item = document.createElement('div');
            item.className = `commodity-item${STATE.activeCommodity === commodity.id ? ' active' : ''}`;
            item.innerHTML = `
                <div class="commodity-icon">${commodity.icon}</div>
                <div class="commodity-info">
                    <div class="commodity-name">${commodity.name}</div>
                    <div class="commodity-region-count">${commodity.regions.length} 个产区</div>
                </div>
                <div class="alert-dot ${alertClass}"></div>
            `;
            item.onclick = () => selectCommodity(commodity);
            container.appendChild(item);
        });
    };

    renderCategory('agriculture', agricultureList);
    renderCategory('energy', energyList);
    renderCategory('metal', metalList);
}

function filterCommodities() {
    const searchText = document.getElementById('commoditySearch').value;
    renderCommodityList(searchText);
}

function checkCommodityAlerts(commodity) {
    let hasWarning = false;
    let hasDanger = false;
    for (const region of commodity.regions) {
        const key = `${region.lat.toFixed(2)}_${region.lng.toFixed(2)}`;
        const weather = STATE.weatherCache[key];
        if (weather) {
            const alerts = checkWeatherAlerts(weather);
            if (alerts === 'danger') hasDanger = true;
            if (alerts === 'warning') hasWarning = true;
        }
    }
    if (hasDanger) return 'danger';
    if (hasWarning) return 'warning';
    return 'normal';
}

// ==================== 商品选择 ====================
function selectCommodity(commodity) {
    STATE.activeCommodity = commodity.id;
    STATE.activeRegion = null;

    // 更新列表高亮
    renderCommodityList(document.getElementById('commoditySearch').value);

    // 清除所有标记
    Object.values(STATE.markers).forEach(m => {
        if (m) map.removeLayer(m);
    });
    STATE.markers = {};

    // 为该商品的所有产区添加标记
    const allRegions = commodity.regions;
    const bounds = [];

    allRegions.forEach((region, index) => {
        const key = `${region.lat.toFixed(2)}_${region.lng.toFixed(2)}`;
        const weather = STATE.weatherCache[key];
        const marker = createRegionMarker(region, commodity, weather, index);
        STATE.markers[`${commodity.id}_${index}`] = marker;
        marker.addTo(map);
        bounds.push([region.lat, region.lng]);
    });

    // 缩放至所有产区
    if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 8 });
    }

    // 更新右侧面板
    updateRightPanelOverview(commodity);
    updateStationCount(commodity);
    updateAlertBar(commodity);
}

function createRegionMarker(region, commodity, weather, index) {
    const tempColor = getTemperatureColor(weather?.currentTemp ?? null);

    // 自定义 DivIcon 用于温度显示
    const icon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
            background: ${tempColor};
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-weight: 700;
            font-size: 12px;
            border: 3px solid rgba(255,255,255,0.3);
            box-shadow: 0 2px 12px rgba(0,0,0,0.5);
            cursor: pointer;
            transition: transform 0.2s;
            line-height: 1;
        ">${weather?.currentTemp !== undefined ? Math.round(weather.currentTemp) + '°' : '···'}</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -20],
    });

    const marker = L.marker([region.lat, region.lng], { icon });

    // 弹出窗口
    marker.bindPopup(() => {
        return createPopupContent(region, commodity, weather);
    }, { className: 'custom-popup', maxWidth: 260 });

    marker.on('click', () => {
        selectRegion(region, commodity, weather);
    });

    marker.on('mouseover', () => {
        marker.openPopup();
    });

    marker.on('mouseout', () => {
        if (STATE.activeRegion?.name !== region.name) {
            marker.closePopup();
        }
    });

    return marker;
}

function createPopupContent(region, commodity, weather) {
    if (!weather) {
        return `<div class="popup-content"><h4>${region.name}</h4><p>气象数据加载中...</p></div>`;
    }
    const w = weather;
    const wmo = WMO_WEATHER_CODES[w.weatherCode] || { icon: '🌡️', desc: '未知' };
    return `
        <div class="popup-content">
            <h4>${commodity.icon} ${region.name}</h4>
            <div class="popup-row"><span>🌡️ 当前温度</span><span>${Math.round(w.currentTemp)}°C</span></div>
            <div class="popup-row"><span>☀️ 最高/最低</span><span>${Math.round(w.maxTemp)}° / ${Math.round(w.minTemp)}°</span></div>
            <div class="popup-row"><span>💧 降水量</span><span>${w.precipitation} mm</span></div>
            <div class="popup-row"><span>💨 风速</span><span>${w.windSpeed} km/h</span></div>
            <div class="popup-row"><span>${wmo.icon} 天气</span><span>${wmo.desc}</span></div>
            <div class="popup-row"><span>🏭 产量</span><span style="font-size:11px; color:#94a3b8;">${region.production}</span></div>
        </div>
    `;
}

// ==================== 产区选择 ====================
function selectRegion(region, commodity, weather) {
    STATE.activeRegion = region;

    // 更新右侧面板详情
    updateRightPanelDetail(region, commodity, weather);

    // 高亮标记
    Object.values(STATE.markers).forEach(m => {
        const el = m.getElement();
        if (el) el.style.filter = 'grayscale(40%)';
    });
    const key = `${commodity.id}_${commodity.regions.indexOf(region)}`;
    const activeMarker = STATE.markers[key];
    if (activeMarker) {
        const el = activeMarker.getElement();
        if (el) {
            el.style.filter = 'none';
            // ✅ 使用 box-shadow + zIndex 代替 transform 缩放，避免破坏 Leaflet 定位
            el.style.zIndex = '1000';
        }
    }

    // 移动地图到该区域
    map.setView([region.lat, region.lng], 8, { animate: true });
}

function updateRightPanelOverview(commodity) {
    document.getElementById('regionName').textContent = commodity.name;
    document.getElementById('commodityTag').textContent = `${commodity.regions.length} 个产区`;
    document.getElementById('weatherCards').innerHTML = `
        <div class="weather-card">
            <div class="weather-icon">🗺️</div>
            <div class="weather-value">${commodity.regions.length}</div>
            <div class="weather-label">监测产区</div>
        </div>
        <div class="weather-card">
            <div class="weather-icon">📊</div>
            <div class="weather-value">实时</div>
            <div class="weather-label">气象数据</div>
        </div>
    `;
    // 重置图表
    updateCharts(null, null);
    document.getElementById('compareContent').innerHTML = '<p class="placeholder-text">点击产区查看详细气象数据</p>';
}

function updateRightPanelDetail(region, commodity, weather) {
    document.getElementById('regionName').textContent = region.name;
    document.getElementById('commodityTag').textContent = commodity.name;

    if (!weather) {
        document.getElementById('weatherCards').innerHTML = '<p class="placeholder-text">气象数据加载中...</p>';
        return;
    }

    const w = weather;
    const wmo = WMO_WEATHER_CODES[w.weatherCode] || { icon: '🌡️', desc: '未知' };
    const alerts = checkWeatherAlerts(weather);
    const alertBorder = alerts === 'danger' ? 'border: 1px solid #ef4444;' : alerts === 'warning' ? 'border: 1px solid #f59e0b;' : '';

    document.getElementById('weatherCards').innerHTML = `
        <div class="weather-card" style="${alertBorder}">
            <div class="weather-icon">${wmo.icon}</div>
            <div class="weather-value">${Math.round(w.currentTemp)}°C</div>
            <div class="weather-label">当前温度</div>
        </div>
        <div class="weather-card">
            <div class="weather-icon">📈</div>
            <div class="weather-value">${Math.round(w.maxTemp)}°</div>
            <div class="weather-label">最高 / ${Math.round(w.minTemp)}° 最低</div>
        </div>
        <div class="weather-card">
            <div class="weather-icon">💧</div>
            <div class="weather-value">${w.precipitation.toFixed(1)}mm</div>
            <div class="weather-label">降水量</div>
        </div>
        <div class="weather-card">
            <div class="weather-icon">💨</div>
            <div class="weather-value">${w.windSpeed}km/h</div>
            <div class="weather-label">风速</div>
        </div>
    `;

    updateCharts(weather, region);

    // 更新对比区
    if (!STATE.comparedRegions.find(r => r.name === region.name)) {
        STATE.comparedRegions.push({ ...region, commodity: commodity.name, weather });
        if (STATE.comparedRegions.length > 4) STATE.comparedRegions.shift();
    }
    renderCompareSection();
}

// ==================== 图表更新 ====================
function updateCharts(weather, region) {
    // 温度趋势图
    if (STATE.temperatureChart) {
        STATE.temperatureChart.destroy();
        STATE.temperatureChart = null;
    }
    if (STATE.precipitationChart) {
        STATE.precipitationChart.destroy();
        STATE.precipitationChart = null;
    }

    if (!weather || !weather.dailyMaxTemps || !weather.dailyPrecip) return;

    const ctx1 = document.getElementById('tempChart');
    if (ctx1) {
        const labels = weather.dailyDates || ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'];
        STATE.temperatureChart = new Chart(ctx1, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: '最高温度 °C',
                        data: weather.dailyMaxTemps,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 3,
                        pointBackgroundColor: '#ef4444',
                    },
                    {
                        label: '最低温度 °C',
                        data: weather.dailyMinTemps,
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 3,
                        pointBackgroundColor: '#3b82f6',
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 12 },
                    },
                },
                scales: {
                    x: {
                        ticks: { color: '#64748b', font: { size: 10 } },
                        grid: { color: 'rgba(51, 65, 85, 0.3)' },
                    },
                    y: {
                        ticks: { color: '#64748b', font: { size: 10 }, callback: v => v + '°' },
                        grid: { color: 'rgba(51, 65, 85, 0.3)' },
                    },
                },
            },
        });
    }

    // 降水趋势图
    const ctx2 = document.getElementById('precipChart');
    if (ctx2) {
        const labels = weather.dailyDates || ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'];
        STATE.precipitationChart = new Chart(ctx2, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: '降水量 mm',
                        data: weather.dailyPrecip,
                        backgroundColor: weather.dailyPrecip.map(v =>
                            v > 50 ? 'rgba(239, 68, 68, 0.7)' :
                                v > 20 ? 'rgba(245, 158, 11, 0.7)' :
                                    'rgba(59, 130, 246, 0.6)'
                        ),
                        borderColor: weather.dailyPrecip.map(v =>
                            v > 50 ? '#ef4444' : v > 20 ? '#f59e0b' : '#3b82f6'
                        ),
                        borderWidth: 1,
                        borderRadius: 4,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 12 },
                    },
                },
                scales: {
                    x: {
                        ticks: { color: '#64748b', font: { size: 10 } },
                        grid: { color: 'rgba(51, 65, 85, 0.3)' },
                    },
                    y: {
                        ticks: { color: '#64748b', font: { size: 10 }, callback: v => v + 'mm' },
                        grid: { color: 'rgba(51, 65, 85, 0.3)' },
                    },
                },
            },
        });
    }
}

// ==================== 对比区域 ====================
function renderCompareSection() {
    const container = document.getElementById('compareContent');
    if (STATE.comparedRegions.length === 0) {
        container.innerHTML = '<p class="placeholder-text">选择多个产区进行对比</p>';
        return;
    }
    container.innerHTML = STATE.comparedRegions.map((r, i) => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid var(--border-color); font-size: 12px;">
            <span><span style="color: #60a5fa;">${r.commodity}</span> ${r.name}</span>
            <span style="font-weight: 600;">${r.weather ? Math.round(r.weather.currentTemp) + '°C' : 'N/A'}</span>
            <button onclick="removeComparedRegion(${i})" style="background: none; border: none; color: #ef4444; cursor: pointer;">✕</button>
        </div>
    `).join('') + '<button onclick="clearComparedRegions()" style="margin-top: 8px; background: var(--border-color); color: var(--text-secondary); border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 11px;">清空对比</button>';
}

function removeComparedRegion(index) {
    STATE.comparedRegions.splice(index, 1);
    renderCompareSection();
}

function clearComparedRegions() {
    STATE.comparedRegions = [];
    renderCompareSection();
}

// ==================== 气象数据获取 ====================
function getAllRegions() {
    const allRegions = [];
    for (const category of ['agriculture', 'energy', 'metal']) {
        for (const commodity of COMMODITY_DATA[category]) {
            for (const region of commodity.regions) {
                // 去重
                const key = `${region.lat.toFixed(2)},${region.lng.toFixed(2)}`;
                if (!allRegions.find(r => `${r.lat.toFixed(2)},${r.lng.toFixed(2)}` === key)) {
                    allRegions.push({ ...region, commodityId: commodity.id, commodityName: commodity.name });
                }
            }
        }
    }
    return allRegions;
}

async function fetchAllWeatherData() {
    const allRegions = getAllRegions();
    const uniqueRegions = [];
    const seen = new Set();
    for (const r of allRegions) {
        const key = `${r.lat.toFixed(2)}_${r.lng.toFixed(2)}`;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueRegions.push(r);
        }
    }

    // 使用 Open-Meteo API 批量获取
    // 不过 Open-Meteo 一次只能查询一个坐标，需要分批请求
    const promises = uniqueRegions.map(async (region) => {
        const cacheKey = `${region.lat.toFixed(2)}_${region.lng.toFixed(2)}`;
        try {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${region.lat}&longitude=${region.lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,weathercode&current_weather=true&timezone=Asia/Shanghai&forecast_days=7`;
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();

            const weatherData = {
                currentTemp: data.current_weather?.temperature ?? null,
                weatherCode: data.current_weather?.weathercode ?? 0,
                windSpeed: data.current_weather?.windspeed ?? 0,
                maxTemp: data.daily?.temperature_2m_max?.[0] ?? null,
                minTemp: data.daily?.temperature_2m_min?.[0] ?? null,
                precipitation: data.daily?.precipitation_sum?.[0] ?? 0,
                dailyMaxTemps: data.daily?.temperature_2m_max ?? [],
                dailyMinTemps: data.daily?.temperature_2m_min ?? [],
                dailyPrecip: data.daily?.precipitation_sum ?? [],
                dailyDates: data.daily?.time ?? [],
                dailyWindMax: data.daily?.windspeed_10m_max ?? [],
                dailyWeatherCodes: data.daily?.weathercode ?? [],
            };
            STATE.weatherCache[cacheKey] = weatherData;
            return { region, weather: weatherData };
        } catch (err) {
            console.warn(`获取 ${region.name} 气象数据失败:`, err.message);
            // 使用模拟数据作为后备
            const mockData = generateMockWeather(region);
            STATE.weatherCache[cacheKey] = mockData;
            return { region, weather: mockData, isMock: true };
        }
    });

    await Promise.allSettled(promises);

    updateAllMarkers();
    updateDataTime();
    updateStationCount();
    updateAlertBar();

    console.log(`✅ 已更新 ${Object.keys(STATE.weatherCache).length} 个产区气象数据`);
}

function generateMockWeather(region) {
    // 基于纬度生成合理的模拟数据
    const baseTemp = 25 - Math.abs(region.lat - 30) * 0.8;
    const now = new Date();
    const dates = [];
    const maxTemps = [];
    const minTemps = [];
    const precip = [];

    for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() + i);
        dates.push(`${d.getMonth() + 1}/${d.getDate()}`);
        const variation = Math.sin(i * 0.8) * 4 + (Math.random() - 0.5) * 3;
        maxTemps.push(Math.round(baseTemp + variation + 5));
        minTemps.push(Math.round(baseTemp + variation - 5));
        precip.push(Math.round(Math.max(0, Math.random() * 15 - (i % 3 === 0 ? -20 : 5)) * 10) / 10);
    }

    return {
        currentTemp: baseTemp + (Math.random() - 0.5) * 4,
        weatherCode: [0, 1, 2, 3, 61, 80][Math.floor(Math.random() * 6)],
        windSpeed: Math.round(5 + Math.random() * 20),
        maxTemp: maxTemps[0],
        minTemp: minTemps[0],
        precipitation: precip[0],
        dailyMaxTemps: maxTemps,
        dailyMinTemps: minTemps,
        dailyPrecip: precip,
        dailyDates: dates,
        dailyWindMax: Array.from({ length: 7 }, () => Math.round(10 + Math.random() * 30)),
        dailyWeatherCodes: Array.from({ length: 7 }, () => [0, 1, 2, 61][Math.floor(Math.random() * 4)]),
    };
}

function updateAllMarkers() {
    // 如果当前有选中的商品，刷新其标记
    if (STATE.activeCommodity) {
        // 找到对应商品
        let activeCommodityObj = null;
        for (const category of ['agriculture', 'energy', 'metal']) {
            const found = COMMODITY_DATA[category].find(c => c.id === STATE.activeCommodity);
            if (found) { activeCommodityObj = found; break; }
        }
        if (activeCommodityObj) {
            // 清除旧标记
            Object.values(STATE.markers).forEach(m => {
                if (m) map.removeLayer(m);
            });
            STATE.markers = {};
            // 重新创建
            activeCommodityObj.regions.forEach((region, index) => {
                const key = `${region.lat.toFixed(2)}_${region.lng.toFixed(2)}`;
                const weather = STATE.weatherCache[key];
                const marker = createRegionMarker(region, activeCommodityObj, weather, index);
                STATE.markers[`${activeCommodityObj.id}_${index}`] = marker;
                marker.addTo(map);
            });
        }
    }
}

// ==================== 气象预警检查 ====================
function checkWeatherAlerts(weather) {
    if (!weather) return 'normal';
    if (weather.currentTemp >= ALERT_THRESHOLDS.temperature.high ||
        weather.currentTemp <= ALERT_THRESHOLDS.temperature.low ||
        weather.precipitation >= ALERT_THRESHOLDS.rainfall.extreme ||
        weather.windSpeed >= ALERT_THRESHOLDS.wind.extreme) {
        return 'danger';
    }
    if (weather.currentTemp >= 35 ||
        weather.currentTemp <= -5 ||
        weather.precipitation >= ALERT_THRESHOLDS.rainfall.heavy ||
        weather.windSpeed >= ALERT_THRESHOLDS.wind.strong) {
        return 'warning';
    }
    return 'normal';
}

function updateAlertBar(commodity) {
    const alertText = document.getElementById('alertText');
    if (!commodity) {
        alertText.textContent = '请选择一个商品查看产区气象预警';
        document.getElementById('alertBar').style.background = 'linear-gradient(135deg, #0f172a, #1e293b)';
        return;
    }

    let dangerCount = 0;
    let warningCount = 0;
    const dangerRegions = [];
    const warningRegions = [];

    for (const region of commodity.regions) {
        const key = `${region.lat.toFixed(2)}_${region.lng.toFixed(2)}`;
        const weather = STATE.weatherCache[key];
        const alerts = checkWeatherAlerts(weather);
        if (alerts === 'danger') { dangerCount++; dangerRegions.push(region.name); }
        if (alerts === 'warning') { warningCount++; warningRegions.push(region.name); }
    }

    if (dangerCount > 0) {
        alertText.textContent = `⚠️ 极端天气预警：${dangerRegions.join('、')} 可能出现极端气象，请密切关注！`;
        document.getElementById('alertBar').style.background = 'linear-gradient(135deg, #450a0a, #7f1d1d)';
    } else if (warningCount > 0) {
        alertText.textContent = `⚡ 天气提醒：${warningRegions.slice(0, 3).join('、')}${warningRegions.length > 3 ? '等' : ''} 有天气风险`;
        document.getElementById('alertBar').style.background = 'linear-gradient(135deg, #422006, #78350f)';
    } else {
        alertText.textContent = '✅ 当前所有产区气象状况正常，无极端天气预警';
        document.getElementById('alertBar').style.background = 'linear-gradient(135deg, #052e16, #14532d)';
    }
}

// ==================== 辅助功能 ====================
function getTemperatureColor(temp) {
    if (temp === null || temp === undefined) return '#64748b';
    if (temp <= -15) return '#2196F3';
    if (temp <= -5) return '#29B6F6';
    if (temp <= 5) return '#4FC3F7';
    if (temp <= 15) return '#81D4FA';
    if (temp <= 22) return '#FFEE58';
    if (temp <= 28) return '#FFA726';
    if (temp <= 35) return '#FF7043';
    return '#EF5350';
}

function updateDataTime() {
    const now = new Date();
    document.getElementById('updateTime').innerHTML = `<i class="fa-solid fa-clock"></i> 数据更新：${now.toLocaleTimeString('zh-CN')}`;
    document.getElementById('dataTime').textContent = now.toISOString().replace('T', ' ').slice(0, 19);
}

function updateStationCount(commodity) {
    const count = commodity ? commodity.regions.length : getAllRegions().length;
    document.getElementById('stationCount').textContent = count;
}

function refreshAllData() {
    const btn = document.querySelector('.btn-refresh');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 刷新中...';
    btn.disabled = true;
    fetchAllWeatherData().then(() => {
        btn.innerHTML = '<i class="fa-solid fa-rotate"></i> 刷新数据';
        btn.disabled = false;
    }).catch(() => {
        btn.innerHTML = '<i class="fa-solid fa-rotate"></i> 刷新数据';
        btn.disabled = false;
    });
}

// ==================== 面板折叠 ====================
function togglePanel(panelId) {
    const panel = document.getElementById(panelId);
    panel.classList.toggle('collapsed');
    const icon = document.getElementById(panelId + 'Icon');
    if (panel.classList.contains('collapsed')) {
        if (panelId === 'leftPanel') {
            icon.classList.remove('fa-chevron-left');
            icon.classList.add('fa-chevron-right');
        } else {
            icon.classList.remove('fa-chevron-right');
            icon.classList.add('fa-chevron-left');
        }
    } else {
        if (panelId === 'leftPanel') {
            icon.classList.remove('fa-chevron-right');
            icon.classList.add('fa-chevron-left');
        } else {
            icon.classList.remove('fa-chevron-left');
            icon.classList.add('fa-chevron-right');
        }
    }
    // 触发地图重绘
    setTimeout(() => map.invalidateSize(), 300);
}

// ==================== 键盘快捷键 ====================
document.addEventListener('keydown', (e) => {
    if (e.key === 'f' && e.ctrlKey) {
        e.preventDefault();
        document.getElementById('commoditySearch').focus();
    }
    if (e.key === 'Escape') {
        STATE.activeRegion = null;
        document.getElementById('commoditySearch').value = '';
        filterCommodities();
    }
});
