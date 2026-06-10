import { useEffect, useMemo, useState } from 'react';

import AppShell from './components/AppShell';
import RoutePlannerPage from './pages/RoutePlannerPage';
import FilterPrefsPage from './pages/FilterPrefsPage';
import RouteOffersMapPage from './pages/RouteOffersMapPage';
import RecommendationsPage from './pages/RecommendationsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import RedeemSuccessPage from './pages/RedeemSuccessPage';
import MerchantOfferPage from './pages/MerchantOfferPage';
import { fallbackOffers, fallbackRoute, fallbackStations } from './data/fallbackData';
import { fetchMapData, fetchRecommendations, fetchStations } from './api/metroApi';

const initialState = {
  startStation: '中山站',
  endStation: '市政府站',
  extraTime: 10,
  maxWalk: 500,
  extraFare: 20,
  budget: 200,
  userPoints: 120,
  departureTime: '18:30',
  route: fallbackRoute,
  recommendations: fallbackOffers,
  mapData: null,
};

export default function App() {
  const [screen, setScreen] = useState('plan');
  const [previousScreen, setPreviousScreen] = useState('offers');
  const [stations, setStations] = useState(fallbackStations);
  const [state, setState] = useState(initialState);
  const [selectedOffer, setSelectedOffer] = useState(fallbackOffers[0]);
  const [loading, setLoading] = useState(false);

  const activeTab = useMemo(() => {
    if (screen === 'filters') return 'plan';
    if (screen === 'detail' || screen === 'success') return 'offers';
    return screen;
  }, [screen]);

  useEffect(() => {
    fetchStations().then((data) => {
      setStations(data);
      setState((prev) => ({
        ...prev,
        startStation: prev.startStation || data[0]?.station_name,
        endStation: prev.endStation || data[1]?.station_name,
      }));
    });
  }, []);

  async function runSearch(nextScreen = 'offers') {
    setLoading(true);

    const payload = {
      start_station: state.startStation,
      end_station: state.endStation,
      user_points: Number(state.userPoints),
      departure_time: state.departureTime,
      budget: Number(state.budget),
      max_walk_m: Number(state.maxWalk),
      extra_fare: Number(state.extraFare),
      extra_time_min: Number(state.extraTime),
    };

    const [recommendationData, mapData] = await Promise.all([
      fetchRecommendations(payload),
      fetchMapData(payload),
    ]);

    setState((prev) => ({
      ...prev,
      route: recommendationData.route || mapData.route || fallbackRoute,
      recommendations: recommendationData.recommendations || fallbackOffers,
      recommendationMessage: recommendationData.message || null,
      mapData,
    }));

    setSelectedOffer((recommendationData.recommendations || fallbackOffers)[0]);
    setLoading(false);
    setScreen(nextScreen);
  }

  function openOffer(offer) {
    setPreviousScreen(screen === 'detail' || screen === 'success' ? 'offers' : screen);
    setSelectedOffer(offer);
    setScreen('detail');
  }

  function navigate(tab) {
    if (tab === 'plan') setScreen('plan');
    if (tab === 'map') setScreen('map');
    if (tab === 'offers') setScreen('offers');
    if (tab === 'merchant') setScreen('merchant');
  }

  return (
    <AppShell activeTab={activeTab} onNavigate={navigate}>
      {loading && <div className="loading-mask">正在計算順路優惠...</div>}

      {screen === 'plan' && (
        <RoutePlannerPage
          state={state}
          setState={setState}
          stations={stations}
          onSearch={() => setScreen('filters')}
        />
      )}

      {screen === 'filters' && (
        <FilterPrefsPage
          state={state}
          setState={setState}
          onBack={() => setScreen('plan')}
          onSearch={() => runSearch('map')}
        />
      )}

      {screen === 'map' && (
        <RouteOffersMapPage state={state} onSelectOffer={openOffer} />
      )}

      {screen === 'offers' && (
        <RecommendationsPage state={state} onSelectOffer={openOffer} />
      )}

      {screen === 'detail' && (
        <ProductDetailPage
          state={state}
          offer={selectedOffer}
          onRedeem={() => setScreen('success')}
          onBack={() => setScreen(previousScreen || 'offers')}
        />
      )}

      {screen === 'success' && (
        <RedeemSuccessPage offer={selectedOffer} onBack={() => setScreen('offers')} />
      )}

      {screen === 'merchant' && <MerchantOfferPage stations={stations} />}
    </AppShell>
  );
}