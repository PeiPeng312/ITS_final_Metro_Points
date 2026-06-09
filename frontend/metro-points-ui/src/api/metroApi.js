import { fallbackOffers, fallbackRoute, fallbackStations } from '../data/fallbackData';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `API error: ${res.status}`);
  }
  return res.json();
}

export async function fetchStations() {
  try {
    const data = await request('/api/stations');
    return data.stations?.length ? data.stations : fallbackStations;
  } catch (error) {
    console.warn('Using fallback stations:', error.message);
    return fallbackStations;
  }
}

export async function fetchOffers() {
  try {
    const data = await request('/api/offers');
    return data.offers?.length ? data.offers : fallbackOffers;
  } catch (error) {
    console.warn('Using fallback offers:', error.message);
    return fallbackOffers;
  }
}

export async function fetchRecommendations(payload) {
  try {
    const data = await request('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (!data.recommendations?.length) {
      return {
        route: data.route || fallbackRoute,
        recommendations: fallbackOffers,
        message: data.message
      };
    }
    return data;
  } catch (error) {
    console.warn('Using fallback recommendations:', error.message);
    return { route: fallbackRoute, recommendations: fallbackOffers, message: null };
  }
}

export async function fetchMapData(params) {
  const query = new URLSearchParams({
    start_station: params.start_station,
    end_station: params.end_station,
    user_points: String(params.user_points ?? 999),
    departure_time: params.departure_time || '18:00'
  });
  if (params.stop_station) query.set('stop_station', params.stop_station);
  if (params.budget != null) query.set('budget', String(params.budget));
  if (params.max_walk_m != null) query.set('max_walk_m', String(params.max_walk_m));
  if (params.extra_fare != null) query.set('extra_fare', String(params.extra_fare));
  if (params.extra_time_min != null) query.set('extra_time_min', String(params.extra_time_min));

  try {
    const data = await request(`/api/map-data?${query.toString()}`);
    return {
      route: data.route || fallbackRoute,
      path_stations: data.path_stations?.length ? data.path_stations : fallbackStations.slice(0, 2),
      offer_markers: data.offer_markers?.length ? data.offer_markers : fallbackOffers
    };
  } catch (error) {
    console.warn('Using fallback map data:', error.message);
    return {
      route: fallbackRoute,
      path_stations: fallbackStations.slice(0, 2),
      offer_markers: fallbackOffers
    };
  }
}

export async function createMerchantOffer(payload) {
  try {
    return await request('/api/merchant/offers', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  } catch (error) {
    const localOffers = JSON.parse(localStorage.getItem('merchantOffers') || '[]');
    const record = { id: Date.now(), ...payload };
    localOffers.push(record);
    localStorage.setItem('merchantOffers', JSON.stringify(localOffers));
    return { ok: true, offer: record, localOnly: true };
  }
}
