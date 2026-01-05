import React, { useState } from 'react';
import styled from 'styled-components';
import Header from '../components/Header';
import Navigation from '../components/Navigation';

const PageContainer = styled.div`
  margin-left: 0;
  padding-top: 60px;
  min-height: 100vh;
  background-color: #F9FAFB;
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 30px;
`;

const HeroSection = styled.div`
  text-align: center;
  margin-bottom: 60px;
`;

const PageHeading = styled.h1`
  font-size: 40px;
  font-weight: 800;
  color: #111827;
  margin-bottom: 16px;
`;

const Subheading = styled.p`
  font-size: 18px;
  color: #6B7280;
  max-width: 700px;
  margin: 0 auto 30px;
  line-height: 1.6;
`;

const ContactGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  margin-bottom: 60px;
  
  @media (min-width: 768px) {
    grid-template-columns: 3fr 2fr;
  }
`;

const ContactFormCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 24px;
`;

const FormGroup = styled.div`
  margin-bottom: 24px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #4B5563;
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  font-size: 15px;
  border: 1px solid var(--gray-light);
  border-radius: 8px;
  transition: border-color 0.2s;
  
  &:focus {
    outline: none;
    border-color: var(--purple-primary);
    box-shadow: 0 0 0 3px rgba(109, 40, 217, 0.1);
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  font-size: 15px;
  border: 1px solid var(--gray-light);
  border-radius: 8px;
  min-height: 150px;
  resize: vertical;
  transition: border-color 0.2s;
  
  &:focus {
    outline: none;
    border-color: var(--purple-primary);
    box-shadow: 0 0 0 3px rgba(109, 40, 217, 0.1);
  }
`;

const SubmitButton = styled.button`
  display: inline-block;
  background: var(--purple-primary);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: var(--purple-dark);
  }
  
  &:disabled {
    background: var(--gray-400);
    cursor: not-allowed;
  }
`;

const ContactInfoCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const ContactMethod = styled.div`
  margin-bottom: 32px;
`;

const ContactMethodTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ContactMethodLink = styled.a`
  font-size: 15px;
  color: var(--purple-primary);
  text-decoration: none;
  display: block;
  margin-bottom: 4px;
  
  &:hover {
    text-decoration: underline;
  }
`;

const ContactText = styled.p`
  font-size: 15px;
  color: #4B5563;
  line-height: 1.6;
  margin-bottom: 4px;
`;

const OfficesSection = styled.div`
  margin-bottom: 60px;
`;

const OfficesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 24px;
  
  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const OfficeCard = styled.div`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const OfficeImage = styled.div`
  height: 180px;
  background-size: cover;
  background-position: center;
`;

const OfficeContent = styled.div`
  padding: 24px;
`;

const OfficeTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 8px;
`;

const OfficeAddress = styled.p`
  font-size: 14px;
  color: #6B7280;
  line-height: 1.6;
  margin-bottom: 16px;
`;

const DirectionsLink = styled.a`
  color: #4F46E5;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 6px;
  
  &:hover {
    text-decoration: underline;
  }
`;

const FaqSection = styled.div`
  margin-bottom: 60px;
`;

const FaqIntro = styled.div`
  text-align: center;
  max-width: 700px;
  margin: 0 auto 40px;
`;

const FaqList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FaqItem = styled.div`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
`;

const FaqQuestion = styled.button<{ active: boolean }>`
  width: 100%;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${props => props.active ? '#F9FAFB' : 'white'};
  border: none;
  text-align: left;
  cursor: pointer;
  
  &:focus {
    outline: none;
  }
`;

const FaqQuestionText = styled.span`
  font-size: 16px;
  font-weight: 600;
  color: #111827;
`;

const FaqIcon = styled.span<{ active: boolean }>`
  transition: transform 0.2s;
  transform: ${props => props.active ? 'rotate(180deg)' : 'rotate(0deg)'};
`;

const FaqAnswer = styled.div<{ active: boolean }>`
  padding: ${props => props.active ? '0 24px 20px' : '0 24px'};
  font-size: 15px;
  color: #4B5563;
  line-height: 1.6;
  max-height: ${props => props.active ? '500px' : '0'};
  overflow: hidden;
  transition: all 0.3s;
`;

const SuccessMessage = styled.div`
  background-color: #ECFDF5;
  color: #065F46;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would normally send the form data to your API
    console.log({ name, email, subject, message });
    
    // Show success message
    setFormSubmitted(true);
    
    // Reset form
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    
    // Hide success message after 5 seconds
    setTimeout(() => {
      setFormSubmitted(false);
    }, 5000);
  };
  
  const toggleQuestion = (index: number) => {
    if (activeQuestion === index) {
      setActiveQuestion(null);
    } else {
      setActiveQuestion(index);
    }
  };
  
  const faqs = [
    {
      question: "How do I get started with FutureVest?",
      answer: "Getting started is easy! Simply create a free account, set up your investment preferences, and explore our stock analysis tools. We recommend starting with our learning center to understand key concepts, then try the stock scanner to find opportunities that match your criteria."
    },
    {
      question: "Is FutureVest available outside the United States?",
      answer: "Yes, FutureVest is available globally. While our primary focus is on US markets, we cover major international exchanges as well, including those in Europe, Asia, and Australia. Data for some international markets may have slight delays compared to US markets."
    },
    {
      question: "What makes FutureVest different from other investment platforms?",
      answer: "FutureVest combines powerful data analysis with an intuitive interface designed for both beginner and advanced investors. Unlike platforms that focus only on charts or fundamentals, we integrate technical, fundamental, and sentiment analysis to provide a comprehensive view of each investment opportunity."
    },
    {
      question: "Can I import my existing portfolio?",
      answer: "Yes, you can import your existing portfolio either manually or by connecting to your brokerage account through our secure API integrations. We support major brokerages including Robinhood, TD Ameritrade, E*TRADE, and more."
    },
    {
      question: "How often is the data updated?",
      answer: "Market data is updated in real-time during market hours for premium subscribers, and with a 15-minute delay for free users. Fundamental data like earnings and financial statements are updated as companies release new information, typically quarterly."
    }
  ];
  
  const offices = [
    {
      city: "San Francisco",
      address: "505 Market Street, Suite 300\nSan Francisco, CA 94105",
      image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1632&q=80",
      directions: "https://maps.google.com"
    },
    {
      city: "New York",
      address: "350 Fifth Avenue, 21st Floor\nNew York, NY 10118",
      image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
      directions: "https://maps.google.com"
    },
    {
      city: "London",
      address: "10 Finsbury Square\nLondon EC2A 1AF\nUnited Kingdom",
      image: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
      directions: "https://maps.google.com"
    }
  ];
  
  return (
    <>
      <Header />
      <Navigation />
      <PageContainer>
        <ContentWrapper>
          <HeroSection>
            <PageHeading>Contact Us</PageHeading>
            <Subheading>
              Have questions or need assistance? Our team is here to help you with any inquiries about FutureVest.
            </Subheading>
          </HeroSection>
          
          <ContactGrid>
            <ContactFormCard>
              <SectionTitle>Send Us a Message</SectionTitle>
              
              {formSubmitted && (
                <SuccessMessage>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10 0C4.5 0 0 4.5 0 10C0 15.5 4.5 20 10 20C15.5 20 20 15.5 20 10C20 4.5 15.5 0 10 0ZM14.2 8.3L9.4 13.1C9 13.5 8.4 13.5 8 13.1L5.8 10.9C5.4 10.5 5.4 9.9 5.8 9.5C6.2 9.1 6.8 9.1 7.2 9.5L8.7 11L12.8 6.9C13.2 6.5 13.8 6.5 14.2 6.9C14.6 7.3 14.6 7.9 14.2 8.3Z" fill="#065F46"/>
                  </svg>
                  Your message has been sent. We'll get back to you shortly!
                </SuccessMessage>
              )}
              
              <form onSubmit={handleSubmit}>
                <FormGroup>
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name"
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email"
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="subject">Subject</Label>
                  <Input 
                    id="subject"
                    type="text" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="What is your message about?"
                    required
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="message">Message</Label>
                  <Textarea 
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message here..."
                    required
                  />
                </FormGroup>
                
                <SubmitButton type="submit">
                  Send Message
                </SubmitButton>
              </form>
            </ContactFormCard>
            
            <ContactInfoCard>
              <SectionTitle>Contact Information</SectionTitle>
              
              <ContactMethod>
                <ContactMethodTitle>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.5 6.66669L9.0755 11.0504C9.63533 11.4236 10.3647 11.4236 10.9245 11.0504L17.5 6.66669M4.16667 15.8334H15.8333C16.7538 15.8334 17.5 15.0872 17.5 14.1667V5.83335C17.5 4.91288 16.7538 4.16669 15.8333 4.16669H4.16667C3.24619 4.16669 2.5 4.91288 2.5 5.83335V14.1667C2.5 15.0872 3.24619 15.8334 4.16667 15.8334Z" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Email Us
                </ContactMethodTitle>
                <ContactMethodLink href="mailto:support@futurevest.io">support@futurevest.io</ContactMethodLink>
                <ContactMethodLink href="mailto:partnerships@futurevest.io">partnerships@futurevest.io</ContactMethodLink>
              </ContactMethod>
              
              <ContactMethod>
                <ContactMethodTitle>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.5 5.83335C2.5 4.91288 3.24619 4.16669 4.16667 4.16669H5.69333C6.11428 4.16669 6.47052 4.44287 6.57802 4.8499L7.57802 8.8499C7.67033 9.20519 7.54089 9.58362 7.25083 9.80835L6.21 10.625C7.12641 12.6147 8.71857 14.2068 10.7083 15.1232L11.525 14.0825C11.7497 13.7924 12.1282 13.663 12.4834 13.7553L16.4834 14.7553C16.8905 14.8628 17.1667 15.2191 17.1667 15.64V17.1667C17.1667 18.0872 16.4205 18.8334 15.5 18.8334H14.1667C7.81548 18.8334 2.5 13.5179 2.5 7.16669V5.83335Z" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Call Us
                </ContactMethodTitle>
                <ContactMethodLink href="tel:+14155550123">+1 (415) 555-0123</ContactMethodLink>
                <ContactText>Monday-Friday: 9am-6pm ET</ContactText>
                <ContactText>Saturday: 10am-2pm ET</ContactText>
              </ContactMethod>
              
              <ContactMethod>
                <ContactMethodTitle>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.5 8.33335C17.5 14.1667 10 19.1667 10 19.1667C10 19.1667 2.5 14.1667 2.5 8.33335C2.5 6.34425 3.29018 4.43655 4.6967 3.03003C6.10322 1.62351 8.01088 0.833344 10 0.833344C11.9891 0.833344 13.8968 1.62351 15.3033 3.03003C16.7098 4.43655 17.5 6.34425 17.5 8.33335Z" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M10 10.8334C11.3807 10.8334 12.5 9.71406 12.5 8.33335C12.5 6.95264 11.3807 5.83335 10 5.83335C8.61929 5.83335 7.5 6.95264 7.5 8.33335C7.5 9.71406 8.61929 10.8334 10 10.8334Z" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Follow Us
                </ContactMethodTitle>
                <ContactMethodLink href="https://twitter.com/futurevest" target="_blank">Twitter</ContactMethodLink>
                <ContactMethodLink href="https://linkedin.com/company/futurevest" target="_blank">LinkedIn</ContactMethodLink>
                <ContactMethodLink href="https://facebook.com/futurevest" target="_blank">Facebook</ContactMethodLink>
              </ContactMethod>
            </ContactInfoCard>
          </ContactGrid>
          
          <OfficesSection>
            <SectionTitle style={{ textAlign: 'center', marginBottom: '30px' }}>Our Offices</SectionTitle>
            
            <OfficesGrid>
              {offices.map((office, index) => (
                <OfficeCard key={index}>
                  <OfficeImage style={{ backgroundImage: `url(${office.image})` }} />
                  <OfficeContent>
                    <OfficeTitle>{office.city}</OfficeTitle>
                    <OfficeAddress>{office.address}</OfficeAddress>
                    <DirectionsLink href={office.directions} target="_blank">
                      Get Directions
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4.66667 11.3333L11.3333 4.66666M11.3333 4.66666H6.66667M11.3333 4.66666V9.33332" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </DirectionsLink>
                  </OfficeContent>
                </OfficeCard>
              ))}
            </OfficesGrid>
          </OfficesSection>
          
          <FaqSection>
            <FaqIntro>
              <SectionTitle>Frequently Asked Questions</SectionTitle>
              <Subheading>
                Find answers to common questions about FutureVest services, features, and account management.
              </Subheading>
            </FaqIntro>
            
            <FaqList>
              {faqs.map((faq, index) => (
                <FaqItem key={index}>
                  <FaqQuestion 
                    active={activeQuestion === index}
                    onClick={() => toggleQuestion(index)}
                  >
                    <FaqQuestionText>{faq.question}</FaqQuestionText>
                    <FaqIcon active={activeQuestion === index}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4 6L8 10L12 6" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </FaqIcon>
                  </FaqQuestion>
                  <FaqAnswer active={activeQuestion === index}>
                    {faq.answer}
                  </FaqAnswer>
                </FaqItem>
              ))}
            </FaqList>
          </FaqSection>
        </ContentWrapper>
      </PageContainer>
    </>
  );
};

export default Contact; 