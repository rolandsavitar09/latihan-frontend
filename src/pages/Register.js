import React, { useState } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Card, Container, Alert, Spinner } from 'react-bootstrap';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      console.log('Register response:', res);
      setMsg('Registrasi berhasil. Silakan login.');
      setLoading(false);
      setTimeout(() => navigate('/login'), 800);
    } catch (err) {
      console.error('Register error object:', err);
      // Ambil pesan terbaik dari server jika ada
      const serverMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        JSON.stringify(err?.response?.data) ||
        err.message;
      setMsg(serverMsg || 'Registrasi gagal');
      setLoading(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Card style={{ width: '420px' }} className="p-4">
        <h4 className="text-center mb-3">Register</h4>

        {msg && <Alert variant={msg.toLowerCase().includes('berhasil') ? 'success' : 'danger'}>{String(msg)}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Control name="name" placeholder="Nama Lengkap" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Control name="email" type="email" placeholder="Email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Control name="password" type="password" placeholder="Password" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Form.Group>
          <Button type="submit" className="w-100" disabled={loading}>
            {loading ? (<><Spinner animation="border" size="sm" /> &nbsp;Mendaftar...</>) : 'Register'}
          </Button>
        </Form>
      </Card>
    </Container>
  );
}

export default Register;