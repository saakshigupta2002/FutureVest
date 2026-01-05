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
  padding: 30px;
`;

const HeroSection = styled.div`
  background: linear-gradient(135deg, var(--purple-primary) 0%, var(--purple-medium) 100%);
  border-radius: 16px;
  padding: 60px 40px;
  margin-bottom: 40px;
  color: white;
  text-align: center;
`;

const PageHeading = styled.h1`
  font-size: 40px;
  font-weight: 800;
  margin-bottom: 16px;
`;

const Subheading = styled.p`
  font-size: 18px;
  max-width: 700px;
  margin: 0 auto 30px;
  line-height: 1.6;
  opacity: 0.9;
`;

const SearchBar = styled.div`
  display: flex;
  max-width: 600px;
  margin: 0 auto;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 16px 20px;
  border: none;
  font-size: 16px;
  
  &:focus {
    outline: none;
  }
`;

const SearchButton = styled.button`
  padding: 0 24px;
  background: var(--purple-primary);
  color: white;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: var(--purple-dark);
  }
`;

const CategoryTabs = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
  overflow-x: auto;
  padding-bottom: 5px;
  
  &::-webkit-scrollbar {
    height: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #D1D5DB;
    border-radius: 4px;
  }
`;

const CategoryTab = styled.button<{ active: boolean }>`
  padding: 12px 20px;
  margin: 0 8px;
  background: ${props => props.active ? 'white' : 'transparent'};
  color: ${props => props.active ? 'var(--purple-primary)' : 'var(--text-medium)'};
  border: 1px solid ${props => props.active ? 'var(--gray-light)' : 'transparent'};
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: ${props => props.active ? '0 2px 6px rgba(0, 0, 0, 0.05)' : 'none'};
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.active ? 'white' : 'var(--gray-50)'};
    color: ${props => props.active ? 'var(--purple-primary)' : 'var(--text-dark)'};
  }
`;

const CoursesGrid = styled.div`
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

const CourseCard = styled.div`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 12px 20px rgba(0, 0, 0, 0.1);
  }
`;

const CourseImageContainer = styled.div`
  position: relative;
  height: 180px;
`;

const CourseImage = styled.div`
  height: 100%;
  background-size: cover;
  background-position: center;
`;

const DifficultyBadge = styled.span<{ level: string }>`
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  background: ${props => {
    switch (props.level) {
      case 'Beginner': return 'rgba(16, 185, 129, 0.9)';
      case 'Intermediate': return 'rgba(245, 158, 11, 0.9)';
      case 'Advanced': return 'rgba(239, 68, 68, 0.9)';
      default: return 'rgba(16, 185, 129, 0.9)';
    }
  }};
  color: white;
  font-size: 12px;
  font-weight: 600;
  border-radius: 4px;
`;

const CourseContent = styled.div`
  padding: 20px;
`;

const CourseCategory = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: #6D28D9;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 8px;
`;

const CourseTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 12px 0;
  line-height: 1.4;
`;

const CourseDescription = styled.p`
  font-size: 14px;
  color: #4B5563;
  margin: 0 0 16px 0;
  line-height: 1.6;
`;

const CourseFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #E5E7EB;
`;

const LessonCount = styled.span`
  font-size: 13px;
  color: #6B7280;
`;

const StartButton = styled.button`
  background: #F3F4F6;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #4B5563;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #E5E7EB;
    color: #1F2937;
  }
`;

const FeaturedCourseSection = styled.div`
  margin-bottom: 60px;
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 24px;
`;

const FeaturedCourse = styled.div`
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  
  @media (min-width: 768px) {
    flex-direction: row;
  }
`;

const FeaturedCourseImage = styled.div`
  height: 240px;
  background-size: cover;
  background-position: center;
  
  @media (min-width: 768px) {
    width: 40%;
    height: auto;
  }
`;

const FeaturedCourseContent = styled.div`
  padding: 30px;
  flex: 1;
  
  @media (min-width: 768px) {
    padding: 40px;
  }
`;

const FeaturedCourseBadge = styled.span`
  display: inline-block;
  background: #4F46E5;
  color: white;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 4px;
  margin-bottom: 16px;
`;

const FeaturedCourseTitle = styled.h3`
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 16px 0;
  line-height: 1.3;
  
  @media (min-width: 768px) {
    font-size: 28px;
  }
`;

const FeaturedCourseDescription = styled.p`
  font-size: 16px;
  color: #4B5563;
  margin: 0 0 24px 0;
  line-height: 1.6;
`;

const FeaturesList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 30px 0;
`;

const FeatureItem = styled.li`
  display: flex;
  align-items: center;
  font-size: 15px;
  color: #4B5563;
  margin-bottom: 12px;
  
  &:before {
    content: "✓";
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    background: #DBEAFE;
    color: #2563EB;
    border-radius: 50%;
    margin-right: 12px;
    font-size: 12px;
  }
`;

const FeaturedCourseButton = styled.button`
  display: inline-block;
  background: #4F46E5;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: #4338CA;
  }
`;

// Mock data for courses
const courses = [
  {
    id: 1,
    title: "Understanding P/E Ratios",
    description: "Learn how the Price-to-Earnings ratio helps you assess a company's valuation and future prospects.",
    category: "Fundamentals",
    difficulty: "Beginner",
    lessons: 5,
    image: "https://images.unsplash.com/photo-1590283603385-c2b72cde865b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
    featured: false
  },
  {
    id: 2,
    title: "Dividend Yield Explained",
    description: "Explore how dividend yields work, what they mean for income investors, and when they matter.",
    category: "Income Investing",
    difficulty: "Beginner",
    lessons: 4,
    image: "https://images.unsplash.com/photo-1621953450317-13450b3de1bb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
    featured: false
  },
  {
    id: 3,
    title: "Market Cap & Company Size",
    description: "Discover the difference between large-cap, mid-cap, and small-cap companies — and how risk levels vary.",
    category: "Fundamentals",
    difficulty: "Beginner",
    lessons: 3,
    image: "https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1073&q=80",
    featured: false
  },
  {
    id: 4,
    title: "Advanced Valuation Models",
    description: "Compare popular valuation models like DCF, PEG, and FutureVest Score for smarter stock analysis.",
    category: "Valuation",
    difficulty: "Intermediate",
    lessons: 8,
    image: "https://images.unsplash.com/photo-1543286386-2e659306cd6c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
    featured: true
  },
  {
    id: 5,
    title: "Behavioral Finance",
    description: "Understand how emotions, psychology, and market sentiment can impact investor decisions.",
    category: "Psychology",
    difficulty: "Intermediate",
    lessons: 6,
    image: "https://images.unsplash.com/photo-1600096194735-ec70b8463112?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
    featured: false
  },
  {
    id: 6,
    title: "Stock Screening Basics",
    description: "Learn how to use screening filters (P/E, growth, sector) to find stocks that match your investment style.",
    category: "Research",
    difficulty: "Beginner",
    lessons: 5,
    image: "https://images.unsplash.com/photo-1613044991998-77eee80ead95?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    featured: false
  },
  {
    id: 7,
    title: "Technical Analysis Patterns",
    description: "Master chart patterns, indicators, and technical signals to identify potential entry and exit points.",
    category: "Technical Analysis",
    difficulty: "Advanced",
    lessons: 10,
    image: "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
    featured: false
  },
  {
    id: 8,
    title: "Options Trading Fundamentals",
    description: "Understand calls, puts, and basic options strategies for hedging and generating income.",
    category: "Options",
    difficulty: "Advanced",
    lessons: 12,
    image: "https://images.unsplash.com/photo-1535320485463-f82909cc8b77?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    featured: false
  },
  {
    id: 9,
    title: "Portfolio Allocation Strategies",
    description: "Learn how to build a diversified portfolio based on your risk tolerance and investment goals.",
    category: "Portfolio Management",
    difficulty: "Intermediate",
    lessons: 7,
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1115&q=80",
    featured: false
  }
];

const Education: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  
  const categories = ['All', 'Fundamentals', 'Valuation', 'Technical Analysis', 'Options', 'Psychology', 'Income Investing', 'Portfolio Management', 'Research'];
  
  const featuredCourse = courses.find(course => course.featured);
  
  // Filter courses based on active category and search term
  return (
    <>
      <Header />
      <Navigation />
      <PageContainer>
        <ContentWrapper>
          <HeroSection>
            <PageHeading>Investment Learning Center</PageHeading>
            <Subheading>
              Master the fundamentals of investing with our comprehensive courses designed for all experience levels
            </Subheading>
            <SearchBar>
              <SearchInput 
                type="text" 
                placeholder="Search for courses..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <SearchButton>Search</SearchButton>
            </SearchBar>
          </HeroSection>
          
          <CategoryTabs>
            {categories.map(category => (
              <CategoryTab 
                key={category}
                active={activeCategory === category}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </CategoryTab>
            ))}
          </CategoryTabs>
          
          <CoursesGrid>
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <CourseCard key={item}>
                <CourseImageContainer>
                  <CourseImage style={{ backgroundColor: 'var(--purple-ultralight)' }} />
                  <DifficultyBadge level="Beginner">
                    Beginner
                  </DifficultyBadge>
                </CourseImageContainer>
                <CourseContent>
                  <CourseCategory>Investment Fundamentals</CourseCategory>
                  <CourseTitle>Course Placeholder {item}</CourseTitle>
                  <CourseDescription>This is a placeholder for a course that will teach you about investing fundamentals.</CourseDescription>
                  <CourseFooter>
                    <LessonCount>5 Lessons</LessonCount>
                    <StartButton>Start Course</StartButton>
                  </CourseFooter>
                </CourseContent>
              </CourseCard>
            ))}
          </CoursesGrid>
        </ContentWrapper>
      </PageContainer>
    </>
  );
};

export default Education;
