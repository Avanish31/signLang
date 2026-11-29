import { Navigate, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/classroom" replace />;
  }

  const handleLogin = async (credentials) => {
    await login(credentials);
    navigate('/classroom', { replace: true });
  };

  return <AuthForm mode="login" onSubmit={handleLogin} />;
}
