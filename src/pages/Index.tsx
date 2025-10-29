import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Users, Bell, Award, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect } from 'react';
import heroImage from '@/assets/hero-campus.jpg';

const Index = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && profile) {
      navigate('/dashboard');
    }
  }, [user, profile, navigate]);

  const features = [
    {
      icon: Calendar,
      title: 'Event Management',
      description: 'Create, discover, and register for campus events seamlessly',
    },
    {
      icon: Users,
      title: 'Club Activities',
      description: 'Join clubs, manage memberships, and stay connected with your interests',
    },
    {
      icon: Bell,
      title: 'Real-time Notices',
      description: 'Never miss important announcements and campus updates',
    },
    {
      icon: Award,
      title: 'Digital Certificates',
      description: 'Get recognized for your participation with digital certificates',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-5"></div>
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                Connect, Engage,{' '}
                <span className="bg-gradient-primary bg-clip-text text-transparent">
                  Thrive
                </span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Your all-in-one platform for campus clubs, events, and community engagement.
                Join the movement transforming college life.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/auth">
                  <Button size="lg" className="group">
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline">
                  Learn More
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-primary opacity-20 blur-3xl rounded-full"></div>
              <img
                src={heroImage}
                alt="Campus students collaborating"
                className="relative rounded-2xl shadow-glow"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need for Campus Life
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From discovering events to managing clubs, CampusConnect brings your campus community together
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="p-6 hover:shadow-card transition-shadow">
                <feature.icon className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="p-12 text-center bg-gradient-hero relative overflow-hidden">
            <div className="absolute inset-0 bg-black/60"></div>
            <div className="relative z-10 space-y-6 text-white">
              <h2 className="text-3xl md:text-4xl font-bold">
                Ready to Transform Your Campus Experience?
              </h2>
              <p className="text-lg max-w-2xl mx-auto opacity-90">
                Join thousands of students already using CampusConnect to make the most of their college life
              </p>
              <Link to="/auth">
                <Button size="lg" variant="secondary">
                  Join Now
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 CampusConnect. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
