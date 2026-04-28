import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { loginStart, loginSuccess, loginFailure, registerStart, registerSuccess, registerFailure, logout } from '../store/authSlice';
import { authService } from '../services/auth.service';
import toast from 'react-hot-toast';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();

  const login = async (email: string, password: string) => {
    dispatch(loginStart());
    try {
      const response = await authService.login({ email, password });
      dispatch(loginSuccess(response.data.data));
      toast.success('Login successful!');
      return response.data.data;
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Login failed';
      dispatch(loginFailure(message));
      toast.error(message);
      throw error;
    }
  };

  const register = async (email: string, password: string, firstName: string, lastName: string, role: string) => {
    dispatch(registerStart());
    try {
      const response = await authService.register({
        email,
        password,
        firstName,
        lastName,
        role: role as 'patient' | 'caregiver',
      });
      dispatch(registerSuccess(response.data.data));
      toast.success('Registration successful!');
      return response.data.data;
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Registration failed';
      dispatch(registerFailure(message));
      toast.error(message);
      throw error;
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
  };

  return { login, register, logout: handleLogout };
};

export default useAuth;
