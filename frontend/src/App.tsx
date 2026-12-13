import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import { ModeProvider } from './context/ModeContext';

import Layout from './components/Layout';

import Dashboard from './pages/Dashboard';
import PlaceOrder from './pages/PlaceOrder';
import KitchenDashboard from './pages/KitchenDashboard';
import OrderHistory from './pages/OrderHistory';

export default function App() {
  return (
    <BrowserRouter>

      <ModeProvider>

        <Routes>

          <Route element={<Layout />}>

            <Route
              index
              element={<Dashboard />}
            />

            <Route
              path="/order"
              element={<PlaceOrder />}
            />

            <Route
              path="/kitchens"
              element={<KitchenDashboard />}
            />

            <Route
              path="/history"
              element={<OrderHistory />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Route>

        </Routes>

      </ModeProvider>

    </BrowserRouter>
  );
}