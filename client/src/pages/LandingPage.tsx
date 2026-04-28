import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, Brain, Pill, TrendingUp } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-gray-200 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">M</span>
            </div>
            <span className="font-bold text-xl text-gray-900">MediMitra</span>
          </div>
          <div className="space-x-4">
            <button onClick={() => navigate('/login')} className="px-6 py-2 text-teal-600 font-semibold hover:bg-teal-50 rounded-lg">
              Login
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold rounded-lg hover:shadow-lg"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center space-y-8">
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 leading-tight">
            Your Health Companion,
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-teal-600"> Always There For You</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Between doctor visits, MediMitra keeps you on track. AI-powered health guidance, medication reminders, symptom tracking, and emotional support — all in one compassionate companion.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg flex items-center justify-center space-x-2"
            >
              <span>Get Started Free</span>
              <ArrowRight size={20} />
            </button>
            <button className="px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:border-teal-500">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gradient-to-br from-teal-50 to-blue-50 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why MediMitra?</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: Brain, title: 'AI Chatbot', desc: 'Get health guidance 24/7' },
              { icon: Pill, title: 'Medication Reminders', desc: 'Never miss a dose' },
              { icon: TrendingUp, title: 'Symptom Tracking', desc: 'Monitor your health trends' },
              { icon: Heart, title: 'Emotional Support', desc: 'Daily wellness check-ins' },
            ].map((feature, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition">
                <feature.icon className="w-12 h-12 text-teal-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Sign Up', desc: 'Create your account in seconds' },
              { step: '2', title: 'Onboard', desc: 'Set up your health profile' },
              { step: '3', title: 'Track & Connect', desc: 'Get personalized guidance daily' },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">What Users Say</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Meera',
                role: 'Diabetes Patient',
                quote: 'MediMitra helps me stay on track with my medications. The reminders are so helpful!',
              },
              {
                name: 'Ramesh',
                role: 'COPD Patient',
                quote: 'The AI chatbot understands my concerns and provides great guidance.',
              },
              {
                name: 'Priya',
                role: 'Caregiver',
                quote: 'I can now monitor my father's health remotely. Peace of mind!',
              },
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-yellow-400">
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-gray-600 mb-4">"{testimonial.quote}"</p>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-teal-600 to-teal-700 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Take Control of Your Health?</h2>
          <p className="text-teal-100 mb-8">Join thousands of users who trust MediMitra</p>
          <button
            onClick={() => navigate('/register')}
            className="px-8 py-4 bg-white text-teal-600 font-semibold rounded-xl hover:bg-gray-100 inline-flex items-center space-x-2"
          >
            <span>Get Started Free</span>
            <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-4">© 2025 MediMitra Health Technologies. All rights reserved.</p>
          <p className="text-sm">DPDPA 2023 Compliant | Privacy First | Your Health, Our Priority</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
