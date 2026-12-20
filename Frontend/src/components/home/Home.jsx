import React from 'react';
import './styles/home.css';
import { useNavigate } from 'react-router-dom';
import { MdPerson2, MdSecurity } from "react-icons/md";
import { BsChatDotsFill } from "react-icons/bs";
import { FaUserFriends, FaGithub, FaInstagram, FaFacebook, FaLinkedin } from "react-icons/fa";
import InstallApp from '../common/InstallApp';
import Contact from './Contact';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-div">
      <div className="main-home">
        <div className="box1-home">
          <p className="tag-line">Connect. Chat. Stay Together.</p>
          <h1>Welcome to</h1>
          <h1 id="h1-c">Friends Chat!</h1>

          <InstallApp />

          <div className="box1-home-div">
            <p>
              Every friendship has a story. <br />
              We turn it into chats
              you’ll love.
            </p>

            <div className="home-button-div">
              <button className="btn-1" onClick={() => navigate("/register")}>
                Get Started
              </button>

              <button className="btn-2" onClick={() => navigate("/login")}>
                <MdPerson2 /> Login
              </button>
            </div>
          </div>
        </div>

        <div className="box2-home">
          <img
            src="/home.png"
            alt="Friends Chat illustration"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      </div>

      <div className="home-sub-container">
        <div className="sub-box1-container">
          <h2>Why Choose <span>Friends Chat?</span></h2>
        </div>

        <div className="sub-box2-container">
          <div className="box-1">
            <div className="msg-icon">
              <BsChatDotsFill size={28} />
            </div>

            <div className="content">
              <h3>Real Time Messaging</h3>
              <p>
                Instantly send and receive
                messages in real-time with
                your friends.
              </p>
            </div>
          </div>

          <div className="box-2">
            <div className="friends-icon">
              <FaUserFriends size={28} />
            </div>

            <div className="content">
              <h3>Friend Management</h3>
              <p>
                Search users, send friend
                requests and build your
                connections.
              </p>
            </div>
          </div>

          <div className="box-3">
            <div className="security-icon">
              <MdSecurity size={28} />
            </div>

            <div className="content">
              <h3>Secure & Private</h3>
              <p>
                Your conversations are safe
                with us. We value your
                privacy.
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="home-contact-section" id="contact">
        <Contact />
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="card-1 card">
            <h3>
              <span><BsChatDotsFill size={28} /></span>
              Friends Chat
            </h3>
            <p>Stay connected. Stay close.</p>
            <p>Made with love for real connections.</p>
            <p>Bringing friends closer, one message at a time.</p>
          </div>

          <div className="card-2 card">
            <h3>Product</h3>
            <p>Real-Time Messaging</p>
            <p>Friend Management</p>
            <p>Instant Communication</p>
            <p>Secure Conversations</p>
          </div>

          <div className="card-3 card">
            <h3>Company</h3>
            <p>About Friends Chat</p>
            <p>Our Mission</p>
            <p>Connect With Us</p>
            <p>Feedback & Suggestions</p>
          </div>

          <div className="card-4 card">
            <h3>Support</h3>
            <p>Help Center</p>
            <p>Getting Started</p>
            <p>Privacy & Security</p>
            <p>Frequently Asked Questions</p>
          </div>

          <div className="card-5 card">
            <h3>Follow Us</h3>
            <p>
              <FaGithub size={22} />
              <FaFacebook size={22} />
              <FaInstagram size={22} />
              <FaLinkedin size={22} />
            </p>
            <p>Stay updated and connected with us.</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Friends Chat. All rights reserved.</p>
          <p>Connect. Chat. Stay Together.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;

