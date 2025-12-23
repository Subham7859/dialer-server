import React from 'react';
import { Phone, Shield, Zap, Globe, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage: React.FC = () => {
    return (
        <div className="landing-container">
            <header className="hero-section">
                <nav className="landing-nav">
                    <div className="logo">
                        <Phone className="logo-icon" size={32} />
                        <span>CloudBridge</span>
                    </div>
                    <div className="nav-actions">
                        <Link to="/login" className="login-link">Login</Link>
                        <Link to="/register" className="register-btn">Sign Up Free</Link>
                    </div>
                </nav>

                <div className="hero-content fade-in">
                    <h1 className="hero-title">
                        Bridge the Gap Between <br />
                        <span className="gradient-text">Web & Cellular</span>
                    </h1>
                    <p className="hero-subtitle">
                        Make professional calls from your browser using your own mobile device as a gateway.
                        Crystal clear communication, anywhere in the world.
                    </p>
                    <div className="hero-cta">
                        <Link to="/register" className="primary-cta">
                            Get Started for Free <ArrowRight size={20} />
                        </Link>
                        <div className="cta-note">100 free minutes • No credit card required</div>
                    </div>
                </div>
            </header>

            <section className="features-grid">
                <FeatureCard
                    icon={<Globe size={32} color="#3b82f6" />}
                    title="Universal Reach"
                    description="Call any phone number globally using your existing cellular plan and network."
                />
                <FeatureCard
                    icon={<Shield size={32} color="#8b5cf6" />}
                    title="Privacy First"
                    description="Your calls are routed through your device. Complete data isolation and security."
                />
                <FeatureCard
                    icon={<Zap size={32} color="#f59e0b" />}
                    title="Instant Setup"
                    description="Pair your mobile gateway in seconds with a unique code and start dialing."
                />
            </section>

            <section className="trust-section glass-panel fade-in">
                <div className="trust-content">
                    <h2>Trusted by 10,000+ Remote Professionals</h2>
                    <div className="trust-logos">
                        <span className="trust-logo">FORBES</span>
                        <span className="trust-logo">TECHCRUNCH</span>
                        <span className="trust-logo">WIRED</span>
                        <span className="trust-logo">THE VERGE</span>
                    </div>
                </div>
            </section>

            <section className="faq-section">
                <h2 className="section-title">Common Questions</h2>
                <div className="faq-grid">
                    <FAQItem
                        question="How does the mobile gateway work?"
                        answer="The CloudBridge app on your phone acts as a secure bridge. When you dial via our web interface, it sends a signal to your phone to initiate a local call, bridging your web audio with the cellular network."
                    />
                    <FAQItem
                        question="Do I need a separate phone number?"
                        answer="No, it uses your existing mobile number and carrier plan. To the recipient, it looks like a standard call from your phone."
                    />
                    <FAQItem
                        question="What are the data requirements?"
                        answer="You need a stable internet connection on both your laptop (for audio) and your phone (for signaling). Standard 4G/5G or Wi-Fi is perfect."
                    />
                    <FAQItem
                        question="Is my audio encrypted?"
                        answer="Yes, all communication between the web client and the mobile gateway is fully end-to-end encrypted."
                    />
                </div>
            </section>

            <section className="pricing-preview" id="pricing">
                <h2 className="section-title">Transparent Pricing</h2>
                <div className="pricing-cards">
                    <PricingCard
                        tier="Starter"
                        price="0"
                        features={["100 Minutes/mo", "1 Mobile Gateway", "30-day History"]}
                        isPopular={false}
                    />
                    <PricingCard
                        tier="Pro"
                        price="19"
                        features={["1,000 Minutes/mo", "1 Mobile Gateway", "Unlimited History", "Call Recordings"]}
                        isPopular={true}
                    />
                    <PricingCard
                        tier="Premium"
                        price="49"
                        features={["5,000 Minutes/mo", "2 Mobile Gateways", "Unlimited History", "Transcriptions"]}
                        isPopular={false}
                    />
                </div>
            </section>

            <footer className="landing-footer">
                <p>&copy; 2025 CloudBridge Dialer. All rights reserved.</p>
                <Link to="/gateway-simulator" style={{ color: 'var(--text-dim)', fontSize: '0.8125rem', marginTop: '1rem', display: 'block' }}>Try Mobile Gateway Simulator</Link>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }: any) => (
    <div className="feature-card glass-panel">
        <div className="feature-icon">{icon}</div>
        <h3>{title}</h3>
        <p>{description}</p>
    </div>
);

const PricingCard = ({ tier, price, features, isPopular }: any) => (
    <div className={`pricing-card glass-panel ${isPopular ? 'popular' : ''}`}>
        {isPopular && <div className="popular-badge">Most Popular</div>}
        <h3>{tier}</h3>
        <div className="price">
            <span className="currency">$</span>
            <span className="amount">{price}</span>
            <span className="period">/mo</span>
        </div>
        <ul className="feature-list">
            {features.map((f: string, i: number) => (
                <li key={i}><CheckCircle2 size={16} color="#10b981" /> {f}</li>
            ))}
        </ul>
        <Link to="/register" className={`pricing-cta ${isPopular ? 'primary' : 'secondary'}`}>
            Choose {tier}
        </Link>
    </div>
);

const FAQItem = ({ question, answer }: any) => (
    <div className="faq-item glass-panel">
        <h4>{question}</h4>
        <p>{answer}</p>
    </div>
);

export default LandingPage;
