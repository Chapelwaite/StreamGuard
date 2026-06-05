import { Routes, Route } from 'react-router-dom';

import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import Layout from './components/layout/Layout.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Channels from './pages/Channels.jsx';
import ChannelEditor from './pages/ChannelEditor.jsx';
import ChannelDetails from './pages/ChannelDetails.jsx';
import Groups from './pages/Groups.jsx';
import Incidents from './pages/Incidents.jsx';
import Reports from './pages/Reports.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected app shell */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/channels" element={<Channels />} />
          <Route path="/channels/new" element={<ChannelEditor />} />
          <Route path="/channels/:id" element={<ChannelDetails />} />
          <Route path="/channels/:id/edit" element={<ChannelEditor />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
