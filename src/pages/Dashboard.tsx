import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users, Bell, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const Dashboard = () => {
  const { profile } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [eventsRes, clubsRes, noticesRes, registrationsRes] = await Promise.all([
        supabase.from('events').select('id', { count: 'exact', head: true }),
        supabase.from('clubs').select('id', { count: 'exact', head: true }),
        supabase.from('notices').select('id', { count: 'exact', head: true }),
        profile?.role === 'student' 
          ? supabase.from('registrations').select('id', { count: 'exact', head: true }).eq('student_id', profile.id)
          : Promise.resolve({ count: 0 }),
      ]);

      return {
        events: eventsRes.count || 0,
        clubs: clubsRes.count || 0,
        notices: noticesRes.count || 0,
        registrations: registrationsRes.count || 0,
      };
    },
  });

  const getWelcomeMessage = () => {
    if (profile?.role === 'admin') return 'Admin Dashboard';
    if (profile?.role === 'faculty') return 'Faculty Dashboard';
    return 'Student Dashboard';
  };

  const statCards = [
    {
      title: 'Total Events',
      value: stats?.events || 0,
      icon: Calendar,
      description: 'Active campus events',
    },
    {
      title: 'Active Clubs',
      value: stats?.clubs || 0,
      icon: Users,
      description: 'Campus organizations',
    },
    {
      title: 'Recent Notices',
      value: stats?.notices || 0,
      icon: Bell,
      description: 'Important announcements',
    },
    ...(profile?.role === 'student' ? [{
      title: 'My Events',
      value: stats?.registrations || 0,
      icon: TrendingUp,
      description: 'Registered events',
    }] : []),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{getWelcomeMessage()}</h1>
        <p className="text-muted-foreground mt-2">
          Welcome back, {profile?.full_name}!
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with common tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {profile?.role === 'admin' && (
              <>
                <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <h3 className="font-semibold">Manage Clubs</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Create and organize clubs
                  </p>
                </Card>
                <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <h3 className="font-semibold">Approve Events</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Review pending events
                  </p>
                </Card>
              </>
            )}
            {profile?.role === 'faculty' && (
              <>
                <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <h3 className="font-semibold">Create Event</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Organize a new event
                  </p>
                </Card>
                <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <h3 className="font-semibold">Post Notice</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Share announcements
                  </p>
                </Card>
              </>
            )}
            {profile?.role === 'student' && (
              <>
                <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <h3 className="font-semibold">Browse Events</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Find upcoming events
                  </p>
                </Card>
                <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <h3 className="font-semibold">Join Clubs</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Explore club opportunities
                  </p>
                </Card>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
