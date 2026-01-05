import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const PageContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #F9FAFB;
`;

const AuthCard = styled.div`
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 450px;
  padding: 40px;
`;

const Logo = styled.div`
  font-size: 24px;
  font-weight: 600;
  color: #1E3A8A;
  text-align: center;
  margin-bottom: 20px;
`;

const FormTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #111827;
  text-align: center;
  margin-bottom: 16px;
`;

const FormDescription = styled.p`
  font-size: 14px;
  color: #6B7280;
  text-align: center;
  margin-bottom: 24px;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #4B5563;
  margin-bottom: 5px;
`;

const Input = styled.input`
  width: 100%;
  height: 40px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  padding: 0 12px;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #1E3A8A;
    box-shadow: 0 0 0 2px rgba(30, 58, 138, 0.1);
  }
`;

const Button = styled.button`
  width: 100%;
  height: 40px;
  background-color: #1E3A8A;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:hover {
    background-color: #1C3176;
  }
  
  &:disabled {
    background-color: #9CA3AF;
    cursor: not-allowed;
  }
`;

const SuccessMessage = styled.div`
  background-color: #D1FAE5;
  border: 1px solid #10B981;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 20px;
  color: #065F46;
  font-size: 14px;
`;

const ErrorMessage = styled.div`
  background-color: #FEE2E2;
  border: 1px solid #EF4444;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 20px;
  color: #991B1B;
  font-size: 14px;
`;

const LoginPrompt = styled.div`
  text-align: center;
  margin-top: 24px;
  font-size: 14px;
  color: #4B5563;
  
  a {
    color: #1E3A8A;
    font-weight: 500;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsSubmitted(true);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <PageContainer>
      <AuthCard>
        <Logo>FutureVest</Logo>
        <FormTitle>Reset your password</FormTitle>
        <FormDescription>
          Enter your email address and we'll send you a link to reset your password.
        </FormDescription>
        
        {isSubmitted ? (
          <>
            <SuccessMessage>
              If an account exists for {email}, you will receive a password reset link at this email address.
            </SuccessMessage>
            <LoginPrompt>
              <Link to="/login">Return to login</Link>
            </LoginPrompt>
          </>
        ) : (
          <>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            
            <form onSubmit={handleSubmit}>
              <FormGroup>
                <Label htmlFor="email">Email address</Label>
                <Input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </FormGroup>
              
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Send reset link'}
              </Button>
            </form>
            
            <LoginPrompt>
              Remember your password? <Link to="/login">Log in</Link>
            </LoginPrompt>
          </>
        )}
      </AuthCard>
    </PageContainer>
  );
};

export default ForgotPassword; 