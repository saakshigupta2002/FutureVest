import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { AuthContext } from '../context/AuthContext';
import { API_HOSTS } from '../config';

const PageContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
`;

const AuthCard = styled.div`
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  width: 450px;
  padding: 40px;
`;

const Logo = styled.div`
  font-size: 24px;
  font-weight: 600;
  color: var(--purple-primary);
  text-align: center;
  margin-bottom: 30px;
`;

const FormTitle = styled.h1`
  font-size: 28px;
  font-weight: 600;
  color: var(--purple-primary);
  text-align: center;
  margin-bottom: 30px;
`;

const FormGroup = styled.div`
  margin-bottom: 24px;
`;

const Input = styled.input`
  width: 100%;
  height: 50px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 0 16px;
  font-size: 15px;
  background-color: #f9f9f9;
  
  &:focus {
    outline: none;
    border-color: var(--purple-primary);
    background-color: white;
    box-shadow: 0 0 0 2px rgba(81, 36, 122, 0.1);
  }
  
  &::placeholder {
    color: #aaa;
  }
`;

const Button = styled.button`
  width: 100%;
  height: 50px;
  background-color: var(--purple-primary);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background-color: var(--purple-dark);
  }
  
  &:disabled {
    background-color: #e8e8e8;
    color: #aaa;
    cursor: not-allowed;
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  margin: 28px 0;
  
  &::before,
  &::after {
    content: '';
    flex: 1;
    border-bottom: 1px solid #e8e8e8;
  }
  
  span {
    padding: 0 15px;
    font-size: 15px;
    color: #8a8a8a;
  }
`;

const SocialButton = styled.button`
  width: 100%;
  height: 50px;
  background-color: white;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 12px;
  transition: all 0.2s;
  
  &:hover {
    background-color: #f9f9f9;
  }
`;

const ForgotPassword = styled.div`
  text-align: right;
  margin-bottom: 24px;
  
  a {
    font-size: 15px;
    color: var(--purple-primary);
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const SignUpPrompt = styled.div`
  text-align: center;
  margin-top: 30px;
  font-size: 15px;
  color: #666;
  
  a {
    color: var(--purple-primary);
    font-weight: 500;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

interface LoginFormData {
  identifier: string; // username or email
  password: string;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<LoginFormData>({
    identifier: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useContext(AuthContext);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError(null); // Clear errors when user types
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_HOSTS.auth}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username: formData.identifier,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

              login(data.username);
      navigate('/');
    } catch (err) {
      setError('Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSocialLogin = (provider: string) => {
    // In a real app, you would implement OAuth login here
    console.log(`Logging in with ${provider}`);
  };
  
  return (
    <PageContainer>
      <AuthCard>
        <Logo>FutureVest</Logo>
        <FormTitle>Log in</FormTitle>
        
        {error && (
          <div style={{ color: '#e53935', fontSize: '15px', marginBottom: '20px', textAlign: 'center' }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <FormGroup>
            <Input
              type="text"
              id="identifier"
              name="identifier"
              value={formData.identifier}
              onChange={handleChange}
              required
              placeholder="Email"
            />
          </FormGroup>
          
          <FormGroup>
            <Input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Password"
            />
          </FormGroup>
          
          <ForgotPassword>
            <Link to="/forgot-password">Forgot your password?</Link>
          </ForgotPassword>
          
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Log in'}
          </Button>
        </form>
        
        <Divider>
          <span>Or continue with</span>
        </Divider>
        
        <SignUpPrompt>
          Don't have an account? <Link to="/register">Sign up</Link>
        </SignUpPrompt>
      </AuthCard>
    </PageContainer>
  );
};

export default Login; 
