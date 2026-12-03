import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Layout from './components/Layout.jsx';
import Dashboard from './components/Dashboard.jsx';
import AddPlayer from './components/AddPlayer.jsx';
import CreateMatch from './components/CreateMatch.jsx';
import JoinRequests from './components/JoinRequests.jsx';
import MyMatches from './components/MyMatches.jsx';

const isLoggedIn = () => Boolean(localStorage.getItem('token'));

function Protected({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  return isLoggedIn() ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />

      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-player" element={<AddPlayer />} />
        <Route path="/create-match" element={<CreateMatch />} />
        <Route path="/join-requests" element={<JoinRequests />} />
        <Route path="/my-matches" element={<MyMatches />} />
      </Route>

      <Route path="*" element={<Navigate to={isLoggedIn() ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
