import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Footer from '../components/Footer';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    vehiclePlates: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, phone, vehiclePlates, password, confirmPassword } = formData;

    if (!name || !email || !password || !confirmPassword) {
      setError('Please complete all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include both letters and numbers.');
      return;
    }

    setIsSubmitting(true);
    const result = await register({ name, email, phone, vehiclePlates, password });
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-civic-800 text-white flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <span className="font-display font-bold text-base text-slate-900">TrafficGuard</span>
        </Link>
        <Link to="/login" className="text-sm font-medium text-civic-800 hover:underline">
          Sign in
        </Link>
      </header>

      <div className="flex-1 bg-civic-grid flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-panel p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Citizen Portal Registration
          </h1>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            Register to submit violation reports, track linked vehicles, and manage citations online.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-lg">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Aarav Mehta"
                required
              />
              <Input
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1-555-0199"
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="citizen@example.com"
              required
            />

            <Input
              label="Your Vehicle Plate(s) (Optional)"
              name="vehiclePlates"
              value={formData.vehiclePlates}
              onChange={handleChange}
              placeholder="MH12AB4821, KA05MN9012"
              hint="Comma-separated. Linking your plate automatically surfaces any citations issued to your vehicle."
              inputClassName="font-mono uppercase"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="8+ chars, letters & numbers"
                required
              />
              <Input
                label="Confirm Password"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                required
              />
            </div>

            <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
              {isSubmitting ? 'Creating Account...' : 'Create Citizen Account'}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-600 mt-5">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-civic-800 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Register;
