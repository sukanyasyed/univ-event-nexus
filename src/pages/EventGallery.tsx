import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const EventGallery = () => {
  const [selectedEvent, setSelectedEvent] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const { profile } = useAuth();

  const { data: events } = useQuery({
    queryKey: ['my-events-for-gallery', profile?.id],
    queryFn: async () => {
      if (profile?.role === 'student') return [];
      
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('faculty_id', profile?.id)
        .order('event_date', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: profile?.role !== 'student',
  });

  const { data: galleryImages, refetch } = useQuery({
    queryKey: ['gallery-images', selectedEvent],
    queryFn: async () => {
      if (!selectedEvent) return [];

      const { data, error } = await supabase.storage
        .from('event-galleries')
        .list(`${selectedEvent}`);

      if (error) throw error;
      
      const urls = data.map(file => {
        const { data: urlData } = supabase.storage
          .from('event-galleries')
          .getPublicUrl(`${selectedEvent}/${file.name}`);
        return urlData.publicUrl;
      });

      return urls;
    },
    enabled: !!selectedEvent,
  });

  const handleUpload = async () => {
    if (!uploadFile || !selectedEvent) {
      toast.error('Please select an event and an image');
      return;
    }

    setUploading(true);
    try {
      const fileExt = uploadFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${selectedEvent}/${fileName}`;

      const { error } = await supabase.storage
        .from('event-galleries')
        .upload(filePath, uploadFile);

      if (error) throw error;

      toast.success('Image uploaded successfully!');
      setUploadFile(null);
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Error uploading image');
    } finally {
      setUploading(false);
    }
  };

  if (profile?.role === 'student') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Event Gallery</h1>
          <p className="text-muted-foreground mt-2">View event photos</p>
        </div>
        <p className="text-center text-muted-foreground py-12">
          Gallery management is only available for faculty and admin
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Event Gallery</h1>
        <p className="text-muted-foreground mt-2">Upload and manage event photos</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload Photos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Select Event</Label>
            <Select value={selectedEvent} onValueChange={setSelectedEvent}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an event" />
              </SelectTrigger>
              <SelectContent>
                {events?.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Select Image</Label>
            <div className="flex gap-2">
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="flex-1"
              />
              <Button onClick={handleUpload} disabled={uploading}>
                <Upload className="mr-2 h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedEvent && (
        <Card>
          <CardHeader>
            <CardTitle>Gallery</CardTitle>
          </CardHeader>
          <CardContent>
            {galleryImages && galleryImages.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {galleryImages.map((url, index) => (
                  <div key={index} className="aspect-square rounded-lg overflow-hidden border">
                    <img
                      src={url}
                      alt={`Event photo ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <ImageIcon className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>No photos uploaded yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default EventGallery;
