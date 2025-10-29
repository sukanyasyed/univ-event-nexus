import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Search, Clock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';

const Events = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { profile } = useAuth();

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*, clubs(name)')
        .eq('status', 'approved')
        .order('event_date', { ascending: true });

      if (error) throw error;
      return data;
    },
  });

  const { data: myRegistrations } = useQuery({
    queryKey: ['my-registrations', profile?.id],
    queryFn: async () => {
      if (!profile?.id || profile.role !== 'student') return [];
      
      const { data, error } = await supabase
        .from('registrations')
        .select('event_id')
        .eq('student_id', profile.id);

      if (error) throw error;
      return data.map(r => r.event_id);
    },
    enabled: profile?.role === 'student',
  });

  const handleRegister = async (eventId: string) => {
    if (!profile?.id) return;

    try {
      const { error } = await supabase
        .from('registrations')
        .insert({ event_id: eventId, student_id: profile.id });

      if (error) throw error;
      toast.success('Successfully registered for event!');
    } catch (error: any) {
      toast.error(error.message || 'Error registering for event');
    }
  };

  const filteredEvents = events?.filter(event =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return <div>Loading events...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Campus Events</h1>
        <p className="text-muted-foreground mt-2">
          Discover and register for upcoming events
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search events..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filteredEvents?.map((event) => (
          <Card key={event.id} className="hover:shadow-card transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl">{event.title}</CardTitle>
                  {event.clubs && (
                    <Badge variant="secondary" className="mt-2">
                      {event.clubs.name}
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription>
                {event.description || 'No description available'}
              </CardDescription>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{format(new Date(event.event_date), 'PPP')}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{event.event_time}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{event.venue}</span>
                </div>
              </div>
              
              {profile?.role === 'student' && (
                <Button
                  className="w-full"
                  disabled={myRegistrations?.includes(event.id)}
                  onClick={() => handleRegister(event.id)}
                >
                  {myRegistrations?.includes(event.id) ? 'Already Registered' : 'Register Now'}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredEvents?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No events found</p>
        </div>
      )}
    </div>
  );
};

export default Events;
