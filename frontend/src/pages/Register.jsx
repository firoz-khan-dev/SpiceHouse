import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Phone, MapPin, Loader2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      loginUser(data.user, data.token);
      toast.success('Account created!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'name', icon: User, placeholder: 'Full Name', type: 'text', required: true },
    { key: 'email', icon: Mail, placeholder: 'Email Address', type: 'email', required: true },
    { key: 'password', icon: Lock, placeholder: 'Password (min 6)', type: 'password', required: true, minLength: 6 },
    { key: 'phone', icon: Phone, placeholder: 'Phone (optional)', type: 'tel', required: false },
  ];

  return (
    <div className="min-h-screen py-12 px-6 bg-gradient-to-br from-orange-50 via-white to-red-50">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md mx-auto bg-white rounded-3xl shadow-xl p-8">
        <h1 className="text-4xl font-display font-extrabold mb-2 text-center">Create Account</h1>
        <p className="text-gray-500 mb-8 text-center">Join us and start ordering</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((f) => (
            <div key={f.key} className="relative">
              <f.icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type={f.type}
                placeholder={f.placeholder}
                className="input-field pl-12"
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                required={f.required}
                minLength={f.minLength}
              />
            </div>
          ))}
          <div className="relative">
            <MapPin className="absolute left-4 top-4 text-gray-400" size={20} />
            <textarea
              placeholder="Delivery Address (optional)"
              className="input-field pl-12"
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <><Loader2 className="animate-spin" size={18} /> Creating...</> : 'Create Account'}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          Already have account? <Link to="/login" className="text-primary-600 font-bold">Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;


