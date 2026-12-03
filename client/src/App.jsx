
import { useEffect, useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import './App.css';

import AdminDashboard from './admin/AdminDashboard';
import AdminLogin from './auth/AdminLogin';
import ProtectedAdminRoute from './auth/ProtectedAdminRoute';
import ForgotPassword from './auth/ForgotPassword';
import ResetPassword from './auth/ResetPassword';

// ================= API URLS =================

const API_URL = 'http://localhost:5000/api/profile/public';
const PROJECTS_API_URL = 'http://localhost:5000/api/projects/public';
const SKILLS_API_URL = 'http://localhost:5000/api/skills';
const EXPERIENCES_API_URL = 'http://localhost:5000/api/experiences';
const EDUCATION_API_URL = 'http://localhost:5000/api/education';
const MESSAGES_API_URL = 'http://localhost:5000/api/messages';
const GRADUATES_API_URL = 'http://localhost:5000/api/graduates';

// ================= SAFE API RESPONSE =================

async function readApiResponse(response) {
  const contentType = response.headers.get('content-type') || '';

  if (!contentType.includes('application/json')) {
    throw new Error(
      'The server did not return JSON. Check your backend route and server.'
    );
  }

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Request failed.');
  }

  return result;
}

// ================= PUBLIC DATA HOOK =================



function usePublicData(url, dataName) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    const cacheKey = `portfolio_cache_${url}`;

    const getCachedData = () => {
      try {
        const cached = localStorage.getItem(cacheKey);
        return cached ? JSON.parse(cached) : null;
      } catch {
        return null;
      }
    };

    const saveCachedData = (items) => {
      try {
        localStorage.setItem(cacheKey, JSON.stringify(items));
      } catch (err) {
        console.warn('Could not save offline data:', err);
      }
    };

    const loadData = async () => {
      try {
        setLoading(true);
        setError('');

        let offlineMode = false;

        try {
          offlineMode =
            localStorage.getItem('portfolioOfflineMode') === 'true';
        } catch {
          offlineMode = false;
        }

        // OFFLINE MODE
        if (offlineMode) {
          const cachedData = getCachedData();

          if (!ignore) {
            if (Array.isArray(cachedData)) {
              setData(cachedData);
              setError('');
            } else {
              setData([]);
              setError(
                `No saved offline ${dataName} available. Connect to the internet and turn Offline Mode OFF first.`
              );
            }
          }

          return;
        }

        // ONLINE MODE
        const response = await fetch(url);
        const result = await readApiResponse(response);

        const items = Array.isArray(result.data)
          ? result.data
          : [];

        saveCachedData(items);

        if (!ignore) {
          setData(items);
          setError('');
        }
      } catch (err) {
        // USE CACHED DATA IF SERVER IS UNAVAILABLE
        const cachedData = getCachedData();

        if (!ignore) {
          if (Array.isArray(cachedData)) {
            setData(cachedData);
            setError('');
          } else {
            setData([]);
            setError(
              err.message || `Could not load ${dataName}.`
            );
          }
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    // Load data when the page opens
    loadData();

    // Reload data when Offline / Online mode changes
    window.addEventListener(
      'portfolio-offline-mode-change',
      loadData
    );

    return () => {
      ignore = true;

      window.removeEventListener(
        'portfolio-offline-mode-change',
        loadData
      );
    };
  }, [url, dataName]);

  return { data, loading, error };
}



// ================= PUBLIC PROJECTS HOOK =================

function usePublicProjects() {
  const result = usePublicData(
    PROJECTS_API_URL,
    'projects'
  );

  return {
    projects: result.data,
    loading: result.loading,
    error: result.error
  };
}

// ================= PUBLIC SKILLS HOOK =================

function usePublicSkills() {
  const result = usePublicData(
    SKILLS_API_URL,
    'skills'
  );

  return {
    skills: result.data,
    loading: result.loading,
    error: result.error
  };
}

// ================= PUBLIC EXPERIENCES HOOK =================

function usePublicExperiences() {
  const result = usePublicData(
    EXPERIENCES_API_URL,
    'experiences'
  );

  return {
    experiences: result.data,
    loading: result.loading,
    error: result.error
  };
}

// ================= PUBLIC EDUCATION HOOK =================

function usePublicEducation() {
  const result = usePublicData(
    EDUCATION_API_URL,
    'education'
  );

  return {
    educations: result.data,
    loading: result.loading,
    error: result.error
  };
}
// ================= PUBLIC GRADUATES HOOK =================

function usePublicGraduates() {
  const result = usePublicData(
    GRADUATES_API_URL,
    'graduates'
  );

  return {
    graduates: result.data,
    loading: result.loading,
    error: result.error
  };
}

// ================= DATE FORMATTER =================

function formatDate(date) {
  if (!date) return '';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable';
  }

  return parsedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short'
  });
}

// ================= PROJECT CARD =================

function ProjectCard({ project }) {
  const technologies = Array.isArray(project.technologies)
    ? project.technologies
    : typeof project.technologies === 'string'
      ? project.technologies.split(',').map(item => item.trim())
      : [];

  return (
    <article className="project-item">

      <div className="project-visual">
        <div className="project-visual-icon">
          &lt;/&gt;
        </div>

        <span className="project-visual-label">
          MY PROJECT
        </span>
      </div>

      <div className="project-content">

        <div className="project-title-row">
          <h2>{project.title}</h2>

          {project.status && (
            <span className="project-status-badge">
              {project.status}
            </span>
          )}
        </div>

        <p className="project-description">
          {project.description}
        </p>

        {technologies.length > 0 && (
          <div className="project-technologies">
            <h3>Technologies Used</h3>

            <div className="technology-tags">
              {technologies.map((technology, index) => (
                <span key={`${technology}-${index}`}>
                  {technology}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="project-links">

          {project.githubLink && (
            <a
              href={project.githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="project-github-btn"
            >
              <span>⌘</span>
              GitHub
            </a>
          )}

          {project.liveDemoLink && (
            <a
              href={project.liveDemoLink}
              target="_blank"
              rel="noopener noreferrer"
              className="project-demo-btn"
            >
              Live Demo
              <span>↗</span>
            </a>
          )}

        </div>

      </div>

    </article>
  );
}

// ================= EXPERIENCE CARD =================

function ExperienceCard({ experience }) {
  return (
    <article className="public-experience-card">

      <div className="experience-card-top">

        <div className="experience-icon">💼</div>

        <div className="experience-heading">

          <span className="experience-label">
            JOB POSITION
          </span>

          <h2>{experience.position}</h2>

          <span className="experience-label">
            COMPANY NAME
          </span>

          <h3>{experience.company}</h3>

        </div>

        {experience.employmentType && (
          <span className="experience-type">
            {experience.employmentType}
          </span>
        )}

      </div>

      <div className="experience-date-row">

        <div className="experience-date">
          <span className="experience-label">
            START DATE
          </span>

          <strong>
            {formatDate(experience.startDate) || 'Not specified'}
          </strong>
        </div>

        <div className="experience-date">
          <span className="experience-label">
            END DATE
          </span>

          <strong>
            {experience.endDate
              ? formatDate(experience.endDate)
              : 'Present'}
          </strong>
        </div>

      </div>

      {experience.location && (
        <p className="experience-location">
          📍 {experience.location}
        </p>
      )}

      <div className="experience-description-box">

        <span className="experience-label">
          JOB DESCRIPTION
        </span>

        <p>{experience.description}</p>

      </div>

    </article>
  );
}
// ================= GRADUATE CARD =================

function GraduateCard({ graduate }) {
  return (
    <article className="public-graduate-card">

      <div className="graduate-card-icon">
        🎓
      </div>

      <div className="public-graduate-content">

        <h2>{graduate.fullName}</h2>

        <p>
          <strong>Student ID:</strong> {graduate.studentId}
        </p>

        <p>
          <strong>Department:</strong> {graduate.department}
        </p>

        <p>
          <strong>Degree:</strong> {graduate.degree}
        </p>

        <p>
          <strong>Graduation Year:</strong> {graduate.graduationYear}
        </p>

        {graduate.email && (
          <p>
            <strong>Email:</strong> {graduate.email}
          </p>
        )}

      </div>

    </article>
  );
}

// ================= HOME PAGE =================

function Home() {
  const [welcomeText, setWelcomeText] = useState('');
  const [greetingText, setGreetingText] = useState('');
  const [roleText, setRoleText] = useState('');

  const {
    projects,
    loading: projectsLoading,
    error: projectsError
  } = usePublicProjects();

  const {
    experiences,
    loading: experiencesLoading,
    error: experiencesError
  } = usePublicExperiences();
  const {
  graduates,
  loading: graduatesLoading,
  error: graduatesError
} = usePublicGraduates();

  const [profile, setProfile] = useState({
    fullName: 'Olif Terecha',
    title: 'Computer Science Student & Developer',
    about:
      'I am passionate about technology, programming, and building modern web applications. I enjoy learning new technologies and creating useful digital solutions.'
  });

  const [profileImage, setProfileImage] = useState(() => {
    try {
      return localStorage.getItem('profileImage') || null;
    } catch (error) {
      console.error('Could not load profile image:', error);
      return null;
    }
  });


  // LOAD PROFILE FROM BACKEND WITH OFFLINE CACHE

  useEffect(() => {
    let ignore = false;

    const cacheKey = `portfolio_cache_${API_URL}`;

    const getCachedProfile = () => {
      try {
        const cached = localStorage.getItem(cacheKey);
        return cached ? JSON.parse(cached) : null;
      } catch {
        return null;
      }
    };

    const loadProfile = async () => {
      try {
        const offlineMode =
          localStorage.getItem('portfolioOfflineMode') === 'true';

        // OFFLINE MODE
        if (offlineMode) {
          const cachedProfile = getCachedProfile();

          if (!ignore && cachedProfile) {
            setProfile(previousProfile => ({
              ...previousProfile,
              ...cachedProfile
            }));
          }

          return;
        }

        // ONLINE MODE
        const response = await fetch(API_URL);
        const result = await readApiResponse(response);

        if (result.data) {
          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify(result.data)
            );
          } catch (cacheError) {
            console.warn('Could not save profile cache:', cacheError);
          }

          if (!ignore) {
            setProfile(previousProfile => ({
              ...previousProfile,
              fullName:
                result.data.fullName || previousProfile.fullName,
              title:
                result.data.title || previousProfile.title,
              about:
                result.data.about || previousProfile.about
            }));
          }
        }
      } catch (error) {
        const cachedProfile = getCachedProfile();

        if (!ignore && cachedProfile) {
          setProfile(previousProfile => ({
            ...previousProfile,
            ...cachedProfile
          }));
        }

        console.error('Could not load homepage profile:', error);
      }
    };

    loadProfile();

    window.addEventListener(
      'portfolio-offline-mode-change',
      loadProfile
    );

    return () => {
      ignore = true;

      window.removeEventListener(
        'portfolio-offline-mode-change',
        loadProfile
      );
    };
  }, []);


  // CHANGE PROFILE IMAGE

  const handleImageChange = event => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      const imageUrl = reader.result;

      try {
        localStorage.setItem('profileImage', imageUrl);
        setProfileImage(imageUrl);
      } catch (error) {
        alert('Image is too large. Please choose a smaller image.');
      }
    };

    reader.onerror = () => {
      alert('Could not read the selected image.');
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const welcome = 'WELCOME TO MY PORTFOLIO';
  const greeting = `Hi, I'm ${profile.fullName}`;
  const role = profile.title;
  const greetingPrefix = "Hi, I'm ";

  // TYPING ANIMATION

  useEffect(() => {
    let index = 0;

    setWelcomeText('');
    setGreetingText('');
    setRoleText('');

    const timer = setInterval(() => {
      index++;

      if (index <= welcome.length) {
        setWelcomeText(welcome.slice(0, index));
      } else if (index <= welcome.length + greeting.length) {
        setGreetingText(
          greeting.slice(0, index - welcome.length)
        );
      } else if (
        index <= welcome.length + greeting.length + role.length
      ) {
        setRoleText(
          role.slice(0, index - welcome.length - greeting.length)
        );
      } else {
        clearInterval(timer);
      }
    }, 65);

    return () => clearInterval(timer);
  }, [profile.fullName, profile.title]);

  return (
    <div className="portfolio">

      {/* NAVBAR */}

      <nav className="navbar">

        <div className="profile-card">

          <div className="profile-avatar">
            {profileImage ? (
              <img src={profileImage} alt="Profile" />
            ) : (
              <span>
                {profile.fullName
                  .split(' ')
                  .map(word => word[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
          </div>

          <div className="profile-info">

            <h2>{profile.fullName}</h2>

            <label
              htmlFor="profile-upload"
              className="change-photo"
              title="Change Profile Photo"
            >
              📷
            </label>

            <input
              type="file"
              id="profile-upload"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />

          </div>

        </div>

        {/* NAVIGATION LINKS */}

        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/about">About</Link></li>
          <li><a href="#experience">Experience</a></li>
          <li><Link to="/projects">Projects</Link></li>
          <li><Link to="/contact">Contact</Link></li>
          <li><Link to="/admin/login">Next</Link></li>
        </ul>

      </nav>

      {/* HOME SECTION */}

      <section id="home" className="hero">

        <div className="hero-content">

          <div className="hero-text">

            <p className="welcome">
              {welcomeText}
            </p>

            <h1>
              {greetingText.slice(0, greetingPrefix.length)}
              <span>
                {greetingText.slice(greetingPrefix.length)}
              </span>
            </h1>

            <h2>{roleText}</h2>

            <p className="description">
              {profile.about}
            </p>

            <div className="hero-buttons">

              <Link to="/projects" className="btn-primary">
                View My Projects
              </Link>

              <Link to="/contact" className="btn-secondary">
                Contact Me
              </Link>

            </div>

          </div>

          {/* RIGHT SIDE TOPICS */}

          <div className="sections-grid">

            <Link to="/about" className="topic-card">
              <h2>About Me</h2>
              <p>Learn more about me and my skills.</p>
            </Link>

            <Link to="/projects" className="topic-card">
              <h2>My Projects</h2>
              <p>Here are some of my development projects.</p>
            </Link>

            <Link to="/contact" className="topic-card">
              <h2>Contact Me</h2>
              <p>Let's connect and work together.</p>
            </Link>

          </div>

        </div>

      </section>

      {/* EXPERIENCE SECTION */}

      <section id="experience" className="home-experiences">

        <main className="page-content">

          <p className="welcome">MY JOURNEY</p>

          <h1>
            Work <span>Experience</span>
          </h1>

          <p className="experience-intro">
            My professional experience, work history and learning journey.
          </p>

          {experiencesLoading && (
            <p className="experience-loading">
              Loading experiences...
            </p>
          )}

          {experiencesError && (
            <p className="experience-error">
              {experiencesError}
            </p>
          )}

          {!experiencesLoading &&
            !experiencesError &&
            experiences.length === 0 && (
              <p className="experience-empty">
                No experiences available yet.
              </p>
            )}

          {!experiencesLoading &&
            !experiencesError &&
            experiences.length > 0 && (
              <div className="public-experience-list">

                {experiences.map(experience => (
                  <ExperienceCard
                    key={experience._id}
                    experience={experience}
                  />
                ))}

              </div>
            )}

        </main>

      </section>

      {/* HOME PROJECTS SECTION */}

      <section className="home-projects">

        <main className="page-content">

          <p className="welcome">MY WORK</p>

          <h1>
            My <span>Projects</span>
          </h1>

          <p>
            Here are my latest projects and development works.
          </p>

          {projectsLoading && (
            <p>Loading projects...</p>
          )}

          {projectsError && (
            <p className="error-message">
              {projectsError}
            </p>
          )}

          {!projectsLoading &&
            !projectsError &&
            projects.length === 0 && (
              <p>No projects available yet.</p>
            )}

          {!projectsLoading && !projectsError && (
            <div className="project-list">

              {projects.slice(0, 3).map(project => (
                <ProjectCard
                  key={project._id}
                  project={project}
                />
              ))}

            </div>
          )}

          <div className="hero-buttons">
            <Link to="/projects" className="btn-primary">
              View All Projects
            </Link>
          </div>

        </main>

      </section>
      {/* PUBLIC GRADUATES SECTION */}

<section className="home-graduates">

  <main className="page-content">

    <p className="welcome">OUR ACHIEVEMENTS</p>

    <h1>
      Our <span>Graduates</span>
    </h1>

    <p>
      Meet our university graduates and celebrate
      their academic achievements.
    </p>

    {graduatesLoading && (
      <p>Loading graduates...</p>
    )}

    {graduatesError && (
      <p className="error-message">
        {graduatesError}
      </p>
    )}

    {!graduatesLoading &&
      !graduatesError &&
      graduates.length === 0 && (
        <p>No graduates available yet.</p>
      )}

    {!graduatesLoading &&
      !graduatesError &&
      graduates.length > 0 && (
        <div className="public-graduates-list">

          {graduates.map(graduate => (
            <GraduateCard
              key={graduate._id}
              graduate={graduate}
            />
          ))}

        </div>
      )}

  </main>

</section>

    </div>
  );
}

// ================= SHARED PAGE NAVIGATION =================

function PageNavigation() {
  return (
    <nav className="page-navigation">
      <Link to="/">Home</Link>
      <Link to="/about">About</Link>
      <Link to="/projects">Projects</Link>
      <Link to="/contact">Contact</Link>
    </nav>
  );
}

// ================= ABOUT PAGE =================

function About() {
  const [profile, setProfile] = useState({
    fullName: 'Olif Terecha',
    title: 'Frontend Developer | React Developer',
    about:
      'I am passionate about technology, programming, and creating modern web applications.'
  });

  const [loading, setLoading] = useState(true);

  const {
    educations,
    loading: educationLoading,
    error: educationError
  } = usePublicEducation();

  const {
    skills,
    loading: skillsLoading,
    error: skillsError
  } = usePublicSkills();

  // LOAD PROFILE


  // LOAD PROFILE WITH OFFLINE CACHE

  useEffect(() => {
    let ignore = false;

    const cacheKey = `portfolio_cache_${API_URL}`;

    const getCachedProfile = () => {
      try {
        const cached = localStorage.getItem(cacheKey);
        return cached ? JSON.parse(cached) : null;
      } catch {
        return null;
      }
    };

    const loadProfile = async () => {
      try {
        const offlineMode =
          localStorage.getItem('portfolioOfflineMode') === 'true';

        // OFFLINE MODE
        if (offlineMode) {
          const cachedProfile = getCachedProfile();

          if (!ignore && cachedProfile) {
            setProfile(previousProfile => ({
              ...previousProfile,
              ...cachedProfile
            }));
          }

          return;
        }

        // ONLINE MODE
        const response = await fetch(API_URL);
        const result = await readApiResponse(response);

        if (result.data) {
          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify(result.data)
            );
          } catch (cacheError) {
            console.warn('Could not save profile cache:', cacheError);
          }

          if (!ignore) {
            setProfile(previousProfile => ({
              ...previousProfile,
              fullName:
                result.data.fullName || previousProfile.fullName,
              title:
                result.data.title || previousProfile.title,
              about:
                result.data.about || previousProfile.about
            }));
          }
        }
      } catch (error) {
        const cachedProfile = getCachedProfile();

        if (!ignore && cachedProfile) {
          setProfile(previousProfile => ({
            ...previousProfile,
            ...cachedProfile
          }));
        }

        console.error(
          'Could not load About page profile:',
          error
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    window.addEventListener(
      'portfolio-offline-mode-change',
      loadProfile
    );

    return () => {
      ignore = true;

      window.removeEventListener(
        'portfolio-offline-mode-change',
        loadProfile
      );
    };
  }, []);


  return (
    <div className="portfolio inner-page">

      <PageNavigation />

      <main className="page-content">

        {/* ABOUT INTRODUCTION */}

        <p className="welcome">GET TO KNOW ME</p>

        <h1>
          About <span>Me</span>
        </h1>

        {loading ? (
          <p>Loading profile information...</p>
        ) : (
          <>
            <h2>{profile.fullName}</h2>
            <h3>{profile.title}</h3>
            <p>{profile.about}</p>
          </>
        )}

        {/* EDUCATION */}

        <h2>Education</h2>

        {educationLoading ? (
          <p>Loading education...</p>
        ) : educationError ? (
          <p className="error-message">
            {educationError}
          </p>
        ) : educations.length === 0 ? (
          <p>No education information available yet.</p>
        ) : (
          <div className="education-list">

            {educations.map(education => (
              <div
                className="education-card"
                key={education._id}
              >

                <h3>{education.degree}</h3>

                <h4>{education.institution}</h4>

                {education.fieldOfStudy && (
                  <p>{education.fieldOfStudy}</p>
                )}

                <p>
                  {formatDate(education.startDate)}
                  {' - '}
                  {education.currentlyStudying
                    ? 'Present'
                    : education.endDate
                      ? formatDate(education.endDate)
                      : 'Not specified'}
                </p>

                {education.description && (
                  <p>{education.description}</p>
                )}

              </div>
            ))}

          </div>
        )}

        {/* TECHNICAL SKILLS */}

        <h2>Technical Skills</h2>

        {skillsLoading ? (
          <p>Loading skills...</p>
        ) : skillsError ? (
          <p className="error-message">
            {skillsError}
          </p>
        ) : skills.length === 0 ? (
          <p>No skills available yet.</p>
        ) : (
          <div className="skills-list">

            {skills.map(skill => (
              <span key={skill._id}>
                {skill.icon && `${skill.icon} `}
                {skill.name}
              </span>
            ))}

          </div>
        )}

        {/* MY GOAL */}

        <h2>My Goal</h2>

        <p>
          My goal is to become a professional full-stack
          developer and build useful digital solutions.
        </p>

      </main>

    </div>
  );
}

// ================= PROJECTS PAGE =================

function Projects() {
  const {
    projects,
    loading,
    error
  } = usePublicProjects();

  return (
    <div className="portfolio inner-page">

      <PageNavigation />

      <main className="page-content">

        <p className="welcome">MY WORK</p>

        <h1>
          My <span>Projects</span>
        </h1>

        {loading && <p>Loading projects...</p>}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && projects.length === 0 && (
          <p>No projects available yet.</p>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="project-list">

            {projects.map(project => (
              <ProjectCard
                key={project._id}
                project={project}
              />
            ))}

          </div>
        )}

      </main>

    </div>
  );
}

// ================= CONTACT PAGE =================

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = event => {
    const { name, value } = event.target;

    setFormData(previousData => ({
      ...previousData,
      [name]: value
    }));
  };

  const handleSubmit = async event => {
    event.preventDefault();

    setLoading(true);
    setSuccess('');
    setError('');

    try {
      const response = await fetch(MESSAGES_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await readApiResponse(response);

      if (!result.success) {
        throw new Error(
          result.message || 'Failed to send message.'
        );
      }

      setSuccess('Your message has been sent successfully!');

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });

    } catch (err) {
      setError(
        err.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="portfolio inner-page">

      <PageNavigation />

      <main className="page-content">

        <p className="welcome">GET IN TOUCH</p>

        <h1>
          Contact <span>Me</span>
        </h1>

        <p>
          Thank you for visiting my portfolio.
          Send me a message using the form below.
        </p>

        {/* CONTACT FORM */}

        <form
          className="contact-form"
          onSubmit={handleSubmit}
        >

          <div className="form-group">
            <label htmlFor="contact-name">
              Full Name
            </label>

            <input
              id="contact-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact-email">
              Email Address
            </label>

            <input
              id="contact-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
              maxLength={254}
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact-subject">
              Subject
            </label>

            <input
              id="contact-subject"
              type="text"
              name="subject"
              placeholder="Enter message subject"
              value={formData.subject}
              onChange={handleChange}
              required
              maxLength={150}
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact-message">
              Your Message
            </label>

            <textarea
              id="contact-message"
              name="message"
              placeholder="Write your message here..."
              value={formData.message}
              onChange={handleChange}
              required
              rows={6}
              maxLength={3000}
            />
          </div>

          {success && (
            <p className="success-message" role="status">
              {success}
            </p>
          )}

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send Message'}
          </button>

        </form>

        {/* SOCIAL MEDIA */}

        <div className="social-section">

          <h2>Connect With Me</h2>

          <div className="social-icons">

            <a
              href="https://github.com/54de3"
              target="_blank"
              rel="noreferrer"
              className="social-icon github"
              aria-label="GitHub"
              title="GitHub"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.75-1.32-3.75-1.32-.51-1.3-1.24-1.65-1.24-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.51 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.43.11-2.98 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.55.23 2.7.11 2.98.72.78 1.15 1.78 1.15 3 0 4.28-2.61 5.22-5.1 5.5.4.35.75 1.02.75 2.06v3.12c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"
                />
              </svg>
            </a>

            <a
              href="https://www.instagram.com/oliftarecha?evlk=MWRwMXl1eHk4bG0ybg=="
              target="_blank"
              rel="noreferrer"
              className="social-icon instagram"
              aria-label="Instagram"
              title="Instagram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle
                  cx="17.5"
                  cy="6.5"
                  r="1.2"
                  fill="currentColor"
                />
              </svg>
            </a>

            <a
              href="https://www.facebook.com/profile.php?id=61565475218669"
              target="_blank"
              rel="noreferrer"
              className="social-icon facebook"
              aria-label="Facebook"
              title="Facebook"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v1.8H7V13h2.8v8h3.7Z"
                />
              </svg>
            </a>

            <a
              href="https://t.me/OliT54"
              target="_blank"
              rel="noreferrer"
              className="social-icon telegram"
              aria-label="Telegram"
              title="Telegram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.8 3.4 18.5 20c-.25 1.17-.92 1.46-1.86.91l-5.14-3.79-2.48 2.39c-.27.27-.5.5-1.02.5l.37-5.23 9.51-8.59c.41-.37-.09-.57-.64-.2L5.48 13.4.4 11.8c-1.1-.35-1.12-1.1.23-1.63L20.48 2.6c.91-.34 1.7.22 1.32.8Z"
                />
              </svg>
            </a>

          </div>

        </div>

      </main>

    </div>
  );
}

// ================= MAIN APP ROUTES =================

function App() {
  return (
    <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/about" element={<About />} />

      <Route path="/projects" element={<Projects />} />

      <Route path="/contact" element={<Contact />} />

      <Route
        path="/admin"
        element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/admin/login"
        element={<AdminLogin />}
      />

      <Route
        path="/admin/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/admin/reset-password/:token"
        element={<ResetPassword />}
      />

    </Routes>
  );
}

export default App;
