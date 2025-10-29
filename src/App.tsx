import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Clubs from "./pages/Clubs";
import Events from "./pages/Events";
import Notices from "./pages/Notices";
import Feedback from "./pages/Feedback";
import Profile from "./pages/Profile";
import CreateNotice from "./pages/CreateNotice";
import EventGallery from "./pages/EventGallery";
import Certificates from "./pages/Certificates";
import ManageEvents from "./pages/admin/ManageEvents";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageFeedback from "./pages/admin/ManageFeedback";
import CreateEvent from "./pages/faculty/CreateEvent";
import CreateClub from "./pages/faculty/CreateClub";
import Attendance from "./pages/faculty/Attendance";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const DashboardLayout = ({ children }: { children: React.ReactNode }) => (
  <SidebarProvider>
    <div className="flex min-h-screen w-full">
      <DashboardSidebar />
      <main className="flex-1 p-8">{children}</main>
    </div>
  </SidebarProvider>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><Dashboard /></DashboardLayout></ProtectedRoute>} />
            <Route path="/clubs" element={<ProtectedRoute><DashboardLayout><Clubs /></DashboardLayout></ProtectedRoute>} />
            <Route path="/events" element={<ProtectedRoute><DashboardLayout><Events /></DashboardLayout></ProtectedRoute>} />
            <Route path="/notices" element={<ProtectedRoute><DashboardLayout><Notices /></DashboardLayout></ProtectedRoute>} />
            <Route path="/feedback" element={<ProtectedRoute><DashboardLayout><Feedback /></DashboardLayout></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><DashboardLayout><Profile /></DashboardLayout></ProtectedRoute>} />
            <Route path="/create-notice" element={<ProtectedRoute><DashboardLayout><CreateNotice /></DashboardLayout></ProtectedRoute>} />
            <Route path="/event-gallery" element={<ProtectedRoute><DashboardLayout><EventGallery /></DashboardLayout></ProtectedRoute>} />
            <Route path="/certificates" element={<ProtectedRoute><DashboardLayout><Certificates /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/manage-events" element={<ProtectedRoute><DashboardLayout><ManageEvents /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/manage-users" element={<ProtectedRoute><DashboardLayout><ManageUsers /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/manage-feedback" element={<ProtectedRoute><DashboardLayout><ManageFeedback /></DashboardLayout></ProtectedRoute>} />
            <Route path="/faculty/create-event" element={<ProtectedRoute><DashboardLayout><CreateEvent /></DashboardLayout></ProtectedRoute>} />
            <Route path="/faculty/create-club" element={<ProtectedRoute><DashboardLayout><CreateClub /></DashboardLayout></ProtectedRoute>} />
            <Route path="/faculty/attendance" element={<ProtectedRoute><DashboardLayout><Attendance /></DashboardLayout></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
