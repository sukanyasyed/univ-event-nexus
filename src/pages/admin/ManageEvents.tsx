import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const ManageEvents = () => {
  const queryClient = useQueryClient();

  const { data: pendingEvents, isLoading } = useQuery({
    queryKey: ['pending-events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*, clubs(name), profiles(full_name)')
        .in('status', ['pending', 'rejected'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async ({ eventId, status }: { eventId: string; status: 'approved' | 'rejected' | 'pending' }) => {
      const { error } = await supabase
        .from('events')
        .update({ status })
        .eq('id', eventId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-events'] });
      toast.success('Event status updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error updating event');
    },
  });

  const handleApprove = (eventId: string) => {
    updateEventMutation.mutate({ eventId, status: 'approved' });
  };

  const handleReject = (eventId: string) => {
    updateEventMutation.mutate({ eventId, status: 'rejected' });
  };

  if (isLoading) return <div>Loading events...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Events</h1>
        <p className="text-muted-foreground mt-2">Approve or reject pending event requests</p>
      </div>

      <div className="grid gap-6">
        {pendingEvents?.map((event) => (
          <Card key={event.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl">{event.title}</CardTitle>
                  <div className="flex gap-2 mt-2">
                    {event.clubs && <Badge variant="secondary">{event.clubs.name}</Badge>}
                    <Badge variant={event.status === 'pending' ? 'default' : 'destructive'}>
                      {event.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">{event.description}</p>
              
              <div className="grid gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{format(new Date(event.event_date), 'PPP')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{event.event_time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{event.venue}</span>
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                Created by: {event.profiles?.full_name}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => handleApprove(event.id)}
                  disabled={event.status === 'approved'}
                  className="flex-1"
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleReject(event.id)}
                  disabled={event.status === 'rejected'}
                  className="flex-1"
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Reject
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {pendingEvents?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No pending events</p>
        </div>
      )}
    </div>
  );
};

export default ManageEvents;
