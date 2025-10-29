import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Award, Download } from 'lucide-react';
import { format } from 'date-fns';

const Certificates = () => {
  const { profile } = useAuth();

  const { data: attendedEvents } = useQuery({
    queryKey: ['attended-events', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('registrations')
        .select('*, events(title, event_date, venue)')
        .eq('student_id', profile?.id)
        .eq('attended', true)
        .order('registered_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!profile?.id && profile?.role === 'student',
  });

  const generateCertificate = (eventTitle: string, eventDate: string) => {
    // Create a simple HTML certificate
    const certificateHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: 'Georgia', serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              margin: 0;
              background: #f5f5f5;
            }
            .certificate {
              width: 800px;
              padding: 60px;
              background: white;
              border: 20px solid #1e3a8a;
              box-shadow: 0 0 20px rgba(0,0,0,0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 40px;
            }
            h1 {
              color: #1e3a8a;
              font-size: 48px;
              margin: 0;
            }
            .subtitle {
              font-size: 24px;
              color: #666;
              margin-top: 10px;
            }
            .content {
              text-align: center;
              margin: 40px 0;
            }
            .name {
              font-size: 36px;
              color: #1e3a8a;
              font-weight: bold;
              margin: 20px 0;
            }
            .details {
              font-size: 18px;
              color: #333;
              line-height: 1.8;
            }
            .footer {
              margin-top: 60px;
              text-align: center;
              font-size: 14px;
              color: #666;
            }
          </style>
        </head>
        <body>
          <div class="certificate">
            <div class="header">
              <h1>CERTIFICATE</h1>
              <div class="subtitle">of Achievement</div>
            </div>
            <div class="content">
              <p class="details">This is to certify that</p>
              <div class="name">${profile?.full_name}</div>
              <p class="details">
                has successfully participated in<br/>
                <strong>${eventTitle}</strong><br/>
                held on ${format(new Date(eventDate), 'MMMM dd, yyyy')}
              </p>
            </div>
            <div class="footer">
              <p>CampusConnect • Certificate of Participation</p>
              <p>Date Issued: ${format(new Date(), 'MMMM dd, yyyy')}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const blob = new Blob([certificateHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `certificate-${eventTitle.replace(/\s+/g, '-').toLowerCase()}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (profile?.role !== 'student') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Certificates</h1>
          <p className="text-muted-foreground mt-2">Available for students only</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Certificates</h1>
        <p className="text-muted-foreground mt-2">Download certificates for attended events</p>
      </div>

      <div className="grid gap-4">
        {attendedEvents?.map((registration) => (
          <Card key={registration.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Award className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle>{registration.events?.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {registration.events?.event_date && format(new Date(registration.events.event_date), 'PPP')}
                    </p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => generateCertificate(
                  registration.events?.title || '',
                  registration.events?.event_date || ''
                )}
              >
                <Download className="mr-2 h-4 w-4" />
                Download Certificate
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {attendedEvents?.length === 0 && (
        <div className="text-center py-12">
          <Award className="mx-auto h-16 w-16 text-muted-foreground mb-4 opacity-50" />
          <p className="text-muted-foreground">No certificates available yet</p>
          <p className="text-sm text-muted-foreground mt-2">
            Attend events to earn certificates!
          </p>
        </div>
      )}
    </div>
  );
};

export default Certificates;
