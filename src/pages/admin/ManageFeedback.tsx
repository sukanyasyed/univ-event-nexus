import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { format } from 'date-fns';

type FeedbackStatus = 'submitted' | 'in_review' | 'resolved';

const ManageFeedback = () => {
  const [selectedFeedback, setSelectedFeedback] = useState<string | null>(null);
  const [response, setResponse] = useState('');
  const [status, setStatus] = useState<FeedbackStatus>('in_review');
  const queryClient = useQueryClient();

  const { data: feedbacks, isLoading } = useQuery({
    queryKey: ['all-feedback'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('feedback')
        .select('*, profiles(full_name)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const updateFeedbackMutation = useMutation({
    mutationFn: async ({ feedbackId, response, status }: { feedbackId: string; response: string; status: FeedbackStatus }) => {
      const { error } = await supabase
        .from('feedback')
        .update({ response, status })
        .eq('id', feedbackId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-feedback'] });
      toast.success('Feedback updated successfully!');
      setSelectedFeedback(null);
      setResponse('');
      setStatus('in_review');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error updating feedback');
    },
  });

  const handleRespond = (feedbackId: string) => {
    if (!response) {
      toast.error('Please provide a response');
      return;
    }
    updateFeedbackMutation.mutate({ feedbackId, response, status });
  };

  if (isLoading) return <div>Loading feedback...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Feedback</h1>
        <p className="text-muted-foreground mt-2">View and respond to student feedback</p>
      </div>

      <div className="grid gap-4">
        {feedbacks?.map((feedback) => (
          <Card key={feedback.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {feedback.profiles?.full_name}
                </CardTitle>
                <Badge className="capitalize">{feedback.status.replace('_', ' ')}</Badge>
              </div>
              <div className="flex gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary" className="capitalize">{feedback.category}</Badge>
                <span>{format(new Date(feedback.created_at), 'PPP')}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Message</Label>
                <p className="mt-1">{feedback.message}</p>
              </div>

              {feedback.response && (
                <div>
                  <Label className="text-muted-foreground">Your Response</Label>
                  <p className="mt-1 text-sm">{feedback.response}</p>
                </div>
              )}

              {selectedFeedback === feedback.id ? (
                <div className="space-y-4 border-t pt-4">
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={status} onValueChange={(value) => setStatus(value as FeedbackStatus)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="in_review">In Review</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Response</Label>
                    <Textarea
                      value={response}
                      onChange={(e) => setResponse(e.target.value)}
                      rows={3}
                      placeholder="Write your response..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => handleRespond(feedback.id)}>
                      Submit Response
                    </Button>
                    <Button variant="outline" onClick={() => setSelectedFeedback(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button onClick={() => setSelectedFeedback(feedback.id)}>
                  Respond to Feedback
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {feedbacks?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No feedback submissions</p>
        </div>
      )}
    </div>
  );
};

export default ManageFeedback;
