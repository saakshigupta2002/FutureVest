import React, { useState, FormEvent, ChangeEvent, useEffect } from 'react';
import styled from 'styled-components';
import { API_HOSTS } from '../config';
import { AuthContext } from '../context/AuthContext';

// Types
type NotificationType = 'priceAlerts' | 'watchlistUpdates' | 'earningsAnnouncements' | 'weeklyReports' | 'marketNews';
type NotificationChannel = 'email' | 'push' | 'sms';

// Styled Components
const PageContainer = styled.div`
  padding: 30px;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  background: linear-gradient(to right, var(--primary-color), var(--primary-dark));
  padding: 24px;
  border-radius: 12px;
  color: white;
  margin-bottom: 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const HeaderTitle = styled.h1`
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
`;

const HeaderSubtitle = styled.p`
  color: #e9d8fd;
  font-size: 16px;
`;

const Card = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;

const TabsContainer = styled.div`
  display: flex;
  border-bottom: 1px solid #e2e8f0;
  overflow-x: auto;
`;

interface TabButtonProps {
  active: boolean;
}

const TabButton = styled.button<TabButtonProps>`
  padding: 16px 24px;
  color: ${props => props.active ? 'var(--primary-color)' : '#4a5568'};
  font-weight: ${props => props.active ? '600' : '500'};
  font-size: 14px;
  background: transparent;
  border: none;
  border-bottom: ${props => props.active ? '2px solid var(--primary-color)' : 'none'};
  cursor: pointer;
  
  &:hover {
    background: ${props => props.active ? 'transparent' : '#f8f9fa'};
    color: var(--primary-color);
  }
`;

const TabContent = styled.div`
  padding: 24px;
`;

const FormContainer = styled.form`
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  
  @media (min-width: 768px) {
    grid-template-columns: 2fr 1fr;
    gap: 40px;
  }
`;

const FormSection = styled.div``;

const FormTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #2d3748;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin-bottom: 20px;
  
  @media (min-width: 640px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
  color: #4a5568;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  font-size: 14px;
  
  &:focus {
    border-color: var(--primary-color);
    outline: none;
    box-shadow: 0 0 0 3px rgba(109, 40, 217, 0.1);
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  font-size: 14px;
  
  &:focus {
    border-color: var(--primary-color);
    outline: none;
    box-shadow: 0 0 0 3px rgba(109, 40, 217, 0.1);
  }
`;

const HelpText = styled.p`
  font-size: 12px;
  color: #718096;
  margin-top: 4px;
`;

const Button = styled.button`
  background-color: var(--primary-color);
  color: white;
  border: none;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 4px;
  cursor: pointer;
  
  &:hover {
    background-color: var(--primary-dark);
  }
  
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

const SuccessMessage = styled.div`
  margin-top: 16px;
  padding: 8px;
  background-color: #c6f6d5;
  color: #276749;
  border-radius: 4px;
`;

const ProfileImageWrapper = styled.div`
  position: relative;
  display: inline-block;
  margin-bottom: 16px;
`;

const ProfileImage = styled.img`
  width: 160px;
  height: 160px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid white;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const EditPhotoButton = styled.label`
  position: absolute;
  bottom: 0;
  right: 0;
  background-color: var(--primary-color);
  color: white;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  
  &:hover {
    background-color: var(--primary-dark);
  }
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 24px 0;
`;

const ActionButton = styled.button<{danger?: boolean}>`
  width: 100%;
  padding: 8px 12px;
  text-align: left;
  background: transparent;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: ${props => props.danger ? '#e53e3e' : '#4a5568'};
  
  &:hover {
    background-color: ${props => props.danger ? '#fed7d7' : '#f7fafc'};
  }
`;

const ProfileSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState<{
    email: string;
    username?: string;
    phone?: string;
    nickname?: string;
    company?: string;
    position?: string;
    registeredAt?: string;
    region?: string;
    bio?: string;
    gender?: string;
    birthday?: string;
    avatar?: string;
  }>({
    email: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

  const { username: contextUsername } = React.useContext(AuthContext);
  const username = contextUsername || localStorage.getItem('username') || 'guest';

  // 多组英文mock数据，增加avatar字段
  const mockProfiles = [
    {
      email: 'john.doe@example.com',
      username: 'johndoe',
      phone: '555-123-4567',
      nickname: 'WallStreetPro',
      company: 'FinTech Labs',
      position: 'Quantitative Analyst',
      registeredAt: '2021-03-15',
      region: 'New York',
      bio: 'Passionate about data-driven investing and AI.',
      gender: 'Male',
      birthday: '1990-08-12',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
    },
    {
      email: 'jane.smith@example.com',
      username: 'janesmith',
      phone: '555-987-6543',
      nickname: 'GrowthQueen',
      company: 'Alpha Capital',
      position: 'Portfolio Manager',
      registeredAt: '2020-11-02',
      region: 'San Francisco',
      bio: 'Loves tech stocks and long-term value.',
      gender: 'Female',
      birthday: '1988-04-25',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
    },
    {
      email: 'alex.lee@example.com',
      username: 'alexlee',
      phone: '555-222-3333',
      nickname: 'ETFMaster',
      company: 'Global Investments',
      position: 'Research Director',
      registeredAt: '2019-07-19',
      region: 'London',
      bio: 'ETF and index investing advocate.',
      gender: 'Non-binary',
      birthday: '1995-12-01',
      avatar: 'https://randomuser.me/api/portraits/men/85.jpg'
    }
  ];

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAvatarUrl(ev.target?.result as string);
        setProfile(p => ({ ...p, avatar: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const res = await fetch(`${API_HOSTS.auth}/api/auth/me?username=${encodeURIComponent(username)}`);
        const result = await res.json();
        let userData: typeof mockProfiles[number] | {} = {};
        if (result.email && result.username) {
          userData = result;
        } else if (result.success && result.data) {
          userData = result.data;
        }
        const randomMock = mockProfiles[Math.floor(Math.random() * mockProfiles.length)];
        const avatar = (userData as any).avatar || randomMock.avatar;
        setAvatarUrl(avatar);
        setProfile({ ...randomMock, ...userData });
      } catch (error) {
        console.error('Error fetching user info:', error);
        const randomMock = mockProfiles[Math.floor(Math.random() * mockProfiles.length)];
        setProfile(randomMock);
        setAvatarUrl(randomMock.avatar);
      }
    };
    fetchUserInfo();
  }, [username]);

  return (
    <PageContainer>
      <Header>
        <HeaderTitle>Profile Settings</HeaderTitle>
        <HeaderSubtitle>Manage your account preferences and personal information</HeaderSubtitle>
      </Header>
      <Card>
        <TabsContainer>
          <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')}>Profile</TabButton>
        </TabsContainer>
        <TabContent>
          {activeTab === 'profile' && (
            <FormContainer>
              <FormSection>
                <FormTitle>Personal Information</FormTitle>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 24 }}>
                  <div style={{ position: 'relative' }}>
                    <img
                      src={avatarUrl || profile.avatar || 'https://randomuser.me/api/portraits/lego/1.jpg'}
                      alt="avatar"
                      style={{ width: 96, height: 96, borderRadius: '50%', objectFit: 'cover', border: '3px solid #eee' }}
                    />
                    <input
                      type="file"
                      accept="image/*"
                      style={{ position: 'absolute', left: 0, top: 0, width: 96, height: 96, opacity: 0, cursor: 'pointer' }}
                      title="Upload avatar"
                      onChange={handleAvatarChange}
                    />
                    <div style={{ position: 'absolute', left: 0, top: 0, width: 96, height: 96, borderRadius: '50%', background: 'rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: 12, pointerEvents: 'none' }}>
                      Edit
                    </div>
                  </div>
                </div>
                <FormGroup>
                  <Label>Email</Label>
                  <Input value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
                </FormGroup>
                {profile.username && (
                  <FormGroup>
                    <Label>Username</Label>
                    <Input value={profile.username} onChange={e => setProfile(p => ({ ...p, username: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.nickname && (
                  <FormGroup>
                    <Label>Nickname</Label>
                    <Input value={profile.nickname} onChange={e => setProfile(p => ({ ...p, nickname: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.phone && (
                  <FormGroup>
                    <Label>Phone</Label>
                    <Input value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.company && (
                  <FormGroup>
                    <Label>Company</Label>
                    <Input value={profile.company} onChange={e => setProfile(p => ({ ...p, company: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.position && (
                  <FormGroup>
                    <Label>Position</Label>
                    <Input value={profile.position} onChange={e => setProfile(p => ({ ...p, position: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.registeredAt && (
                  <FormGroup>
                    <Label>Registered At</Label>
                    <Input value={profile.registeredAt} onChange={e => setProfile(p => ({ ...p, registeredAt: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.region && (
                  <FormGroup>
                    <Label>Region</Label>
                    <Input value={profile.region} onChange={e => setProfile(p => ({ ...p, region: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.gender && (
                  <FormGroup>
                    <Label>Gender</Label>
                    <Input value={profile.gender} onChange={e => setProfile(p => ({ ...p, gender: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.birthday && (
                  <FormGroup>
                    <Label>Birthday</Label>
                    <Input value={profile.birthday} onChange={e => setProfile(p => ({ ...p, birthday: e.target.value }))} />
                  </FormGroup>
                )}
                {profile.bio && (
                  <FormGroup>
                    <Label>Bio</Label>
                    <Input value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} />
                  </FormGroup>
                )}
              </FormSection>
            </FormContainer>
          )}
        </TabContent>
      </Card>
    </PageContainer>
  );
};

export default ProfileSettings;