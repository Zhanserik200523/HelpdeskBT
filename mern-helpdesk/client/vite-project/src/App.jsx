// src/App.jsx
import { Route, Routes } from 'react-router-dom';
import { PrivateRoute, RoleRoute } from './auth.jsx';
import Header from './components/Header.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MyTickets from './pages/MyTickets.jsx';
import NewTicket from './pages/NewTicket.jsx';
import TicketView from './pages/TicketView.jsx';
import StaffTickets from './pages/StaffTickets.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import Faq from './pages/Faq.jsx';

import FaqAdmin from './pages/FaqAdmin.jsx';
export default function App() {
    return (
        <>
            <Header />
            <div style={{ padding: 16 }}>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route
                        path="/tickets/new"
                        element={
                            <PrivateRoute>
                                <NewTicket />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/tickets/me"
                        element={
                            <PrivateRoute>
                                <MyTickets />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/tickets/:id"
                        element={
                            <PrivateRoute>
                                <TicketView />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/staff"
                        element={
                            <RoleRoute>
                                <StaffTickets />
                            </RoleRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <RoleRoute roles={['admin']}>
                                <AdminUsers />
                            </RoleRoute>
                        }
                    />
                    <Route path="/faq" element={<Faq/>} />

                    <Route path="/admin/faq" element={<FaqAdmin />} />
                </Routes>
            </div>
        </>
    );
}
