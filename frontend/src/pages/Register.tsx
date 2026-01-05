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
  background-color: #f9fafb;
`;

const AuthCard = styled.div`
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  width: 500px;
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
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  text-align: center;
  margin-bottom: 10px;
`;

const FormSubtitle = styled.p`
  font-size: 15px;
  color: #6b7280;
  text-align: center;
  margin-bottom: 40px;
`;

const FormGroup = styled.div`
  margin-bottom: 24px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  height: 42px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0 12px;
  font-size: 14px;
  background-color: white;
  
  &:focus {
    outline: none;
    border-color: var(--purple-primary);
    box-shadow: 0 0 0 2px rgba(81, 44, 133, 0.1);
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const Select = styled.select`
  width: 100%;
  height: 42px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0 12px;
  font-size: 14px;
  background-color: white;
  
  &:focus {
    outline: none;
    border-color: var(--purple-primary);
    background-color: white;
    box-shadow: 0 0 0 2px rgba(81, 44, 133, 0.1);
  }
`;

const Button = styled.button`
  width: 100%;
  height: 42px;
  background-color: #e5e7eb;
  color: #4b5563;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background-color: #d1d5db;
  }
  
  &:disabled {
    background-color: #f3f4f6;
    color: #9ca3af;
    cursor: not-allowed;
  }

  &.primary {
    background-color: var(--purple-primary);
    color: white;
    
    &:hover {
      background-color: var(--purple-dark);
    }
  }
`;

const BackButton = styled.button`
  height: 42px;
  background-color: white;
  color: #4b5563;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  padding: 0 20px;
  
  &:hover {
    background-color: #f9fafb;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 30px;
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  margin: 24px 0;
  
  &::before,
  &::after {
    content: '';
    flex: 1;
    border-bottom: 1px solid #e5e7eb;
  }
  
  span {
    padding: 0 15px;
    font-size: 14px;
    color: #6b7280;
  }
`;

const LoginPrompt = styled.div`
  text-align: center;
  margin-top: 30px;
  font-size: 14px;
  color: #4b5563;
  
  a {
    color: var(--purple-primary);
    font-weight: 500;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const AgreementText = styled.div`
  font-size: 13px;
  color: #6b7280;
  text-align: center;
  margin-top: 24px;
  
  a {
    color: var(--purple-primary);
    font-weight: 500;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const ProgressContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
  gap: 12px;
`;

const ProgressDot = styled.div<{ active: boolean; completed: boolean }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: ${props => 
    props.active || props.completed ? 'var(--purple-primary)' : '#e5e7eb'};
  transition: all 0.3s ease;
`;

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
    <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
  </svg>
);

const CardContainer = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
`;

const InvestmentCard = styled.div<{ selected: boolean }>`
  border: 1px solid ${props => props.selected ? 'var(--purple-primary)' : '#e5e7eb'};
  border-radius: 6px;
  padding: 16px;
  flex: 1;
  cursor: pointer;
  transition: all 0.2s;
  background-color: ${props => props.selected ? '#eff6ff' : '#f9fafb'};
  
  &:hover {
    border-color: ${props => props.selected ? 'var(--purple-primary)' : '#93c5fd'};
  }
`;

const CardTitle = styled.h3`
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 6px;
  color: #374151;
`;

const CardDescription = styled.p`
  font-size: 13px;
  color: #6b7280;
`;

const ErrorMessage = styled.div`
  color: #ef4444;
  font-size: 13px;
  margin-top: 6px;
`;

interface RegisterFormData {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  investmentExperience: string;
  investmentGoals: string[];
  initialInvestment: string;
  riskTolerance: string;
}

interface FormErrors {
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<RegisterFormData>({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    investmentExperience: '',
    investmentGoals: [],
    initialInvestment: '',
    riskTolerance: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);

  const validateField = (name: keyof RegisterFormData, value: string): string | undefined => {
    switch (name) {
      case 'email':
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? undefined : 'Please enter a valid email';
      case 'password':
        return value.length >= 8 ? undefined : 'Password must be at least 8 characters';
      case 'confirmPassword':
        return value === formData.password ? undefined : 'Passwords do not match';
      case 'username':
      case 'firstName':
      case 'lastName':
        return value.trim() ? undefined : `${name} is required`;
      default:
        return undefined;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (Object.keys(errors).includes(name)) {
      setErrors({
        ...errors,
        [name]: validateField(name as keyof RegisterFormData, value),
      });
    }
  };

  const handleGoalSelection = (goal: string) => {
    const updatedGoals = formData.investmentGoals.includes(goal)
      ? formData.investmentGoals.filter(g => g !== goal)
      : [...formData.investmentGoals, goal];

    setFormData({
      ...formData,
      investmentGoals: updatedGoals,
    });
  };

  const validateStep = (stepNumber: number): boolean => {
    if (stepNumber === 1) {
      const stepErrors: FormErrors = {};
      const fieldsToValidate = ['email', 'password', 'confirmPassword'];
      
      fieldsToValidate.forEach(field => {
        const error = validateField(field as keyof RegisterFormData, formData[field as keyof RegisterFormData] as string);
        if (error) stepErrors[field as keyof FormErrors] = error;
      });

      setErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }
    
    return true;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(step)) {
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_HOSTS.auth}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password
        }),
      });
      if (!response.ok) {
        const data = await response.json();
        setErrors({ email: data.error || 'Registration failed' });
        return;
      }
      login(formData.username);
      navigate('/login');
    } catch (error) {
      setErrors({ email: 'Network error, please try again later' });
    } finally {
      setLoading(false);
    }
  };

  const handleSocialRegistration = (provider: string) => {
    console.log(`Registering with ${provider}`);
    // Here you would implement social auth logic
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <FormTitle>Create your account</FormTitle>
            <FormSubtitle>Start your investment journey with FutureVest</FormSubtitle>
            
            <FormGroup>
              <Label htmlFor="email">Email</Label>
              <Input
                type="email"
                id="email"
                name="email"
                placeholder="Your email address"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <ErrorMessage>{errors.email}</ErrorMessage>}
            </FormGroup>
            
            <FormGroup>
              <Label htmlFor="password">Password</Label>
              <Input
                type="password"
                id="password"
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
              />
              {errors.password && <ErrorMessage>{errors.password}</ErrorMessage>}
            </FormGroup>
            
            <FormGroup>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {errors.confirmPassword && <ErrorMessage>{errors.confirmPassword}</ErrorMessage>}
            </FormGroup>
            
            <Button 
              className="primary" 
              onClick={nextStep}
              disabled={!formData.email || !formData.password || !formData.confirmPassword}
            >
              Continue
            </Button>
            
            <Divider>
              <span>Or</span>
            </Divider>
            
            <LoginPrompt>
              Already have an account? <Link to="/login">Sign in</Link>
            </LoginPrompt>
          </>
        );
      
      case 2:
        return (
          <>
            <FormTitle>Personal Information</FormTitle>
            <FormSubtitle>Tell us a bit about yourself</FormSubtitle>
            
            <ProgressContainer>
              <ProgressDot active={step >= 1} completed={step > 1} />
              <ProgressDot active={step >= 2} completed={step > 2} />
              <ProgressDot active={step >= 3} completed={step > 3} />
              <ProgressDot active={step >= 4} completed={step > 4} />
            </ProgressContainer>
            
            <FormGroup>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                type="text"
                id="firstName"
                name="firstName"
                placeholder="Your first name"
                value={formData.firstName}
                onChange={handleChange}
              />
              {errors.firstName && <ErrorMessage>{errors.firstName}</ErrorMessage>}
            </FormGroup>
            
            <FormGroup>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                type="text"
                id="lastName"
                name="lastName"
                placeholder="Your last name"
                value={formData.lastName}
                onChange={handleChange}
              />
              {errors.lastName && <ErrorMessage>{errors.lastName}</ErrorMessage>}
            </FormGroup>
            
            <FormGroup>
              <Label htmlFor="username">Username</Label>
              <Input
                type="text"
                id="username"
                name="username"
                placeholder="Choose a username"
                value={formData.username}
                onChange={handleChange}
              />
              {errors.username && <ErrorMessage>{errors.username}</ErrorMessage>}
            </FormGroup>
            
            <ButtonGroup>
              <BackButton onClick={prevStep}>Back</BackButton>
              <Button 
                className="primary" 
                onClick={nextStep}
                disabled={!formData.firstName || !formData.lastName || !formData.username}
              >
                Continue
              </Button>
            </ButtonGroup>
          </>
        );
      
      case 3:
        return (
          <>
            <FormTitle>Investment Profile</FormTitle>
            <FormSubtitle>Help us customize your experience</FormSubtitle>
            
            <ProgressContainer>
              <ProgressDot active={step >= 1} completed={step > 1} />
              <ProgressDot active={step >= 2} completed={step > 2} />
              <ProgressDot active={step >= 3} completed={step > 3} />
              <ProgressDot active={step >= 4} completed={step > 4} />
            </ProgressContainer>
            
            <FormGroup>
              <Label htmlFor="investmentExperience">Investment Experience</Label>
              <Select
                id="investmentExperience"
                name="investmentExperience"
                value={formData.investmentExperience}
                onChange={handleChange}
              >
                <option value="">Select your experience level</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </Select>
            </FormGroup>
            
            <FormGroup>
              <Label>Investment Goals</Label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                {['Long-term Growth', 'Income Generation', 'Retirement', 'Short-term Gains', 'Education Savings', 'Real Estate'].map(goal => (
                  <div 
                    key={goal}
                    style={{
                      border: formData.investmentGoals.includes(goal) ? '2px solid var(--purple-primary)' : '1px solid #e5e7eb',
                      borderRadius: '6px',
                      padding: '12px 16px',
                      cursor: 'pointer',
                      backgroundColor: formData.investmentGoals.includes(goal) ? '#eff6ff' : '#f9fafb',
                    }}
                    onClick={() => handleGoalSelection(goal)}
                  >
                    {goal}
                  </div>
                ))}
              </div>
            </FormGroup>
            
            <ButtonGroup>
              <BackButton onClick={prevStep}>Back</BackButton>
              <Button 
                className="primary" 
                onClick={nextStep}
                disabled={!formData.investmentExperience || formData.investmentGoals.length === 0}
              >
                Continue
              </Button>
            </ButtonGroup>
          </>
        );
      
      case 4:
        return (
          <>
            <FormTitle>Risk Tolerance & Investment</FormTitle>
            <FormSubtitle>Last step to complete your profile</FormSubtitle>
            
            <ProgressContainer>
              <ProgressDot active={step >= 1} completed={step > 1} />
              <ProgressDot active={step >= 2} completed={step > 2} />
              <ProgressDot active={step >= 3} completed={step > 3} />
              <ProgressDot active={step >= 4} completed={false} />
            </ProgressContainer>
            
            <FormGroup>
              <Label htmlFor="initialInvestment">Initial Investment Amount</Label>
              <Select
                id="initialInvestment"
                name="initialInvestment"
                value={formData.initialInvestment}
                onChange={handleChange}
              >
                <option value="">Select amount range</option>
                <option value="under1k">Under $1,000</option>
                <option value="1k-5k">$1,000 - $5,000</option>
                <option value="5k-10k">$5,000 - $10,000</option>
                <option value="10k-50k">$10,000 - $50,000</option>
                <option value="over50k">Over $50,000</option>
              </Select>
            </FormGroup>
            
            <FormGroup>
              <Label htmlFor="riskTolerance">Risk Tolerance</Label>
              <Select
                id="riskTolerance"
                name="riskTolerance"
                value={formData.riskTolerance}
                onChange={handleChange}
              >
                <option value="">Select your risk tolerance</option>
                <option value="conservative">Conservative</option>
                <option value="moderate">Moderate</option>
                <option value="aggressive">Aggressive</option>
                <option value="veryAggressive">Very Aggressive</option>
              </Select>
            </FormGroup>
            
            <ButtonGroup>
              <BackButton onClick={prevStep}>Back</BackButton>
              <Button 
                className="primary" 
                onClick={handleSubmit}
                disabled={!formData.initialInvestment || !formData.riskTolerance || loading}
              >
                {loading ? 'Creating Account...' : 'Complete Setup'}
              </Button>
            </ButtonGroup>
            
            <AgreementText>
              By clicking Complete Setup, you agree to our <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>.
            </AgreementText>
          </>
        );
      
      default:
        return null;
    }
  };

  return (
    <PageContainer>
      <AuthCard>
        <Logo>FutureVest</Logo>
        {renderStep()}
      </AuthCard>
    </PageContainer>
  );
};

export default Register; 
