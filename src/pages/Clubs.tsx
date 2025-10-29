import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const Clubs = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { profile } = useAuth();

  const { data: clubs, isLoading } = useQuery({
    queryKey: ['clubs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clubs')
        .select('*, profiles(full_name)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const { data: myClubs } = useQuery({
    queryKey: ['my-clubs', profile?.id],
    queryFn: async () => {
      if (!profile?.id || profile.role !== 'student') return [];
      
      const { data, error } = await supabase
        .from('club_members')
        .select('club_id')
        .eq('student_id', profile.id);

      if (error) throw error;
      return data.map(m => m.club_id);
    },
    enabled: profile?.role === 'student',
  });

  const handleJoinClub = async (clubId: string) => {
    if (!profile?.id) return;

    try {
      const { error } = await supabase
        .from('club_members')
        .insert({ club_id: clubId, student_id: profile.id });

      if (error) throw error;
      toast.success('Successfully joined club!');
    } catch (error: any) {
      toast.error(error.message || 'Error joining club');
    }
  };

  const filteredClubs = clubs?.filter(club =>
    club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    club.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return <div>Loading clubs...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Campus Clubs</h1>
        <p className="text-muted-foreground mt-2">
          Discover and join clubs that match your interests
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search clubs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredClubs?.map((club) => (
          <Card key={club.id} className="hover:shadow-card transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{club.name}</CardTitle>
                    {club.category && (
                      <p className="text-xs text-muted-foreground">{club.category}</p>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription>
                {club.description || 'No description available'}
              </CardDescription>
              
              {profile?.role === 'student' && (
                <Button
                  className="w-full"
                  disabled={myClubs?.includes(club.id)}
                  onClick={() => handleJoinClub(club.id)}
                >
                  {myClubs?.includes(club.id) ? 'Already Joined' : 'Join Club'}
                </Button>
              )}
              
              {club.profiles && (
                <p className="text-sm text-muted-foreground">
                  Coordinator: {club.profiles.full_name}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredClubs?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No clubs found</p>
        </div>
      )}
    </div>
  );
};

export default Clubs;
