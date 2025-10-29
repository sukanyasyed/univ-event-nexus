import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';

const Attendance = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();

  const { data: myEvents } = useQuery({
    queryKey: ['faculty-events', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('faculty_id', profile?.id)
        .eq('status', 'approved')
        .order('event_date', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: registrations, refetch } = useQuery({
    queryKey: ['event-registrations'],
    queryFn: async () => {
      if (!myEvents || myEvents.length === 0) return [];
      
      const eventIds = myEvents.map(e => e.id);
      const { data, error } = await supabase
        .from('registrations')
        .select('*, profiles(full_name), events(title)')
        .in('event_id', eventIds)
        .order('registered_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!myEvents && myEvents.length > 0,
  });

  const updateAttendanceMutation = useMutation({
    mutationFn: async ({ registrationId, attended }: { registrationId: string; attended: boolean }) => {
      const { error } = await supabase
        .from('registrations')
        .update({ attended })
        .eq('id', registrationId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-registrations'] });
      toast.success('Attendance updated!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error updating attendance');
    },
  });

  const handleAttendanceChange = (registrationId: string, attended: boolean) => {
    updateAttendanceMutation.mutate({ registrationId, attended });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mark Attendance</h1>
        <p className="text-muted-foreground mt-2">Track student attendance for your events</p>
      </div>

      <div className="space-y-4">
        {myEvents?.map((event) => {
          const eventRegistrations = registrations?.filter(r => r.event_id === event.id) || [];
          
          return (
            <Card key={event.id}>
              <CardHeader>
                <CardTitle>{event.title}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(event.event_date), 'PPP')} • {eventRegistrations.length} participants
                </p>
              </CardHeader>
              <CardContent>
                {eventRegistrations.length > 0 ? (
                  <div className="space-y-3">
                    {eventRegistrations.map((registration) => (
                      <div key={registration.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Checkbox
                            checked={registration.attended}
                            onCheckedChange={(checked) => 
                              handleAttendanceChange(registration.id, checked as boolean)
                            }
                          />
                          <span>{registration.profiles?.full_name}</span>
                        </div>
                        {registration.attended && (
                          <span className="text-sm text-green-600">✓ Present</span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">No registrations yet</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {myEvents?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No events found</p>
        </div>
      )}
    </div>
  );
};

export default Attendance;
