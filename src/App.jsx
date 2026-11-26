
import { useEffect, useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import './App.css';

// ================= HOME PAGE =================

function Home() {
  const [welcomeText, setWelcomeText] = useState('');
  const [greetingText, setGreetingText] = useState('');
  const [roleText, setRoleText] = useState('');

  // PROFILE IMAGE
  const [profileImage, setProfileImage] = useState(() => {
    try {
      return localStorage.getItem('profileImage') || null;
    } catch (error) {
      console.error('Could not load profile image:', error);
      return null;
    }
  });

  // CHANGE PROFILE IMAGE
  const handleImageChange = (event) => {
    const file = event.target.files[0];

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
  const greeting = "Hi, I'm Olif Terecha";
  const role = 'Computer Science Student & Developer';
  const greetingPrefix = "Hi, I'm ";

  // TYPING ANIMATION
  useEffect(() => {
    let index = 0;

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
  }, []);

  return (
    <div className="portfolio">

      {/* NAVBAR */}
      <nav className="navbar">

        {/* PROFILE CARD */}
        <div className="profile-card">

          <div className="profile-avatar">
            {profileImage ? (
              <img src={profileImage} alt="Profile" />
            ) : (
              <span>OT</span>
            )}
          </div>

          <div className="profile-info">
            <h2>Olif Terecha</h2>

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
          <li><Link to="/projects">Projects</Link></li>
          <li><Link to="/contact">Contact</Link></li>
        </ul>

      </nav>

      {/* HOME SECTION */}
      <section id="home" className="hero">

        <div className="hero-content">

          {/* LEFT SIDE - INTRODUCTION */}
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

            <h2>
              {roleText}
            </h2>

            <p className="description">
              I am passionate about technology,
              programming, and building modern
              web applications. I enjoy learning
              new technologies and creating
              useful digital solutions.
            </p>

            {/* BUTTONS */}
            <div className="hero-buttons">

              <Link to="/projects" className="btn-primary">
                View My Projects
              </Link>

              <Link to="/contact" className="btn-secondary">
                Contact Me
              </Link>

            </div>

          </div>

          {/* RIGHT SIDE - THREE TOPICS */}
          <div className="sections-grid">

            <Link to="/about" className="topic-card">
              <h2>About Me</h2>
              <p>
                Learn more about me and my skills.
              </p>
            </Link>

            <Link to="/projects" className="topic-card">
              <h2>My Projects</h2>
              <p>
                Here are some of my development projects.
              </p>
            </Link>

            <Link to="/contact" className="topic-card">
              <h2>Contact Me</h2>
              <p>
                Let's connect and work together.
              </p>
            </Link>

          </div>

        </div>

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
  return (
    <div className="portfolio inner-page">

      <PageNavigation />

      <main className="page-content">

        <p className="welcome">GET TO KNOW ME</p>

        <h1>
          About <span>Me</span>
        </h1>

        <p>
          Hello! My name is Olif Terecha. I am a Computer
          Science student and an aspiring web developer.
          I am passionate about technology, programming,
          and creating modern web applications.
        </p>

        <h2>Education</h2>

        <p>
          Computer Science Student — Ambo University,
          Woliso Campus.
        </p>

        <h2>Technical Skills</h2>

        <div className="skills-list">
          <span>HTML</span>
          <span>CSS</span>
          <span>JavaScript</span>
          <span>React</span>
          <span>Git</span>
          <span>GitHub</span>
        </div>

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
  return (
    <div className="portfolio inner-page">

      <PageNavigation />

      <main className="page-content">

        <p className="welcome">MY WORK</p>

        <h1>
          My <span>Projects</span>
        </h1>

        <div className="project-list">

          <article className="project-item">
            <h2>Netflix Clone</h2>
            <p>
              A movie browsing interface built with React.
            </p>
            <span>React · JavaScript · CSS</span>
          </article>

          <article className="project-item">
            <h2>Amazon Clone</h2>
            <p>
              An e-commerce website practice project.
            </p>
            <span>React · JavaScript · CSS</span>
          </article>

          <article className="project-item">
            <h2>CampusConnect</h2>
            <p>
              A university website project designed to
              support students and university services.
            </p>
            <span>React · CSS</span>
          </article>

          <article className="project-item">
            <h2>Personal Portfolio</h2>
            <p>
              My personal website to introduce myself,
              my skills, and my development projects.
            </p>
            <span>React · CSS · JavaScript</span>
          </article>

        </div>

      </main>

    </div>
  );
}

// ================= CONTACT PAGE =================


function Contact() {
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
          You can connect with me through these social media platforms.
        </p>

        <div className="contact-list">

          <a
            href="https://github.com/54de3"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>

          <a
            href="https://www.instagram.com/oliftarecha?evlk=MWRwMXl1eHk4bG0ybg=="
            target="_blank"
            rel="noreferrer"
          >
            Instagram
          </a>

          <a
            href="https://www.facebook.com/profile.php?id=61565475218669"
            target="_blank"
            rel="noreferrer"
          >
            Facebook
          </a>

          <a
            href="https://t.me/OliT54"
            target="_blank"
            rel="noreferrer"
          >
            Telegram
          </a>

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
    </Routes>
  );
}

export default App;
