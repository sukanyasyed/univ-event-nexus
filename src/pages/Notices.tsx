import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const Notices = () => {
  const { data: notices, isLoading } = useQuery({
    queryKey: ['notices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notices')
        .select('*, profiles(full_name)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <div>Loading notices...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Campus Notices</h1>
        <p className="text-muted-foreground mt-2">Stay updated with important announcements</p>
      </div>

      <div className="space-y-4">
        {notices?.map((notice) => (
          <Card key={notice.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle>{notice.title}</CardTitle>
                {notice.category && <Badge>{notice.category}</Badge>}
              </div>
              <CardDescription>
                Posted by {notice.profiles?.full_name} • {format(new Date(notice.created_at), 'PPP')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{notice.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Notices;
