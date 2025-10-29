import {
  LayoutDashboard,
  Users,
  Calendar,
  Bell,
  MessageSquare,
  UserCircle,
  LogOut,
  Plus,
  CheckSquare,
  UserCog,
  Image,
  Award,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

export function DashboardSidebar() {
  const { open } = useSidebar();
  const { profile, signOut } = useAuth();

  const getNavItems = () => {
    const commonItems = [
      { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
      { title: 'Clubs', url: '/clubs', icon: Users },
      { title: 'Events', url: '/events', icon: Calendar },
      { title: 'Notices', url: '/notices', icon: Bell },
      { title: 'Profile', url: '/profile', icon: UserCircle },
    ];

    if (profile?.role === 'admin') {
      return [
        ...commonItems,
        { title: 'Manage Events', url: '/admin/manage-events', icon: CheckSquare },
        { title: 'Manage Users', url: '/admin/manage-users', icon: UserCog },
        { title: 'Manage Feedback', url: '/admin/manage-feedback', icon: MessageSquare },
        { title: 'Create Notice', url: '/create-notice', icon: Plus },
        { title: 'Gallery', url: '/event-gallery', icon: Image },
      ];
    }

    if (profile?.role === 'faculty') {
      return [
        ...commonItems,
        { title: 'Create Event', url: '/faculty/create-event', icon: Plus },
        { title: 'Create Club', url: '/faculty/create-club', icon: Plus },
        { title: 'Create Notice', url: '/create-notice', icon: Plus },
        { title: 'Attendance', url: '/faculty/attendance', icon: CheckSquare },
        { title: 'Gallery', url: '/event-gallery', icon: Image },
      ];
    }

    return [
      ...commonItems,
      { title: 'Feedback', url: '/feedback', icon: MessageSquare },
      { title: 'Certificates', url: '/certificates', icon: Award },
    ];
  };

  const items = getNavItems();

  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted/50';

  return (
    <Sidebar>
      <SidebarContent>
        <div className="p-4 border-b">
          <h2 className={`font-bold ${!open ? 'text-center text-xs' : 'text-lg'}`}>
            {!open ? 'CC' : 'CampusConnect'}
          </h2>
          {open && profile && (
            <p className="text-sm text-muted-foreground capitalize mt-1">
              {profile.role} Portal
            </p>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className={getNavCls}>
                      <item.icon className="h-4 w-4" />
                      {open && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto p-4 border-t">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={signOut}
          >
            <LogOut className="h-4 w-4" />
            {open && <span className="ml-2">Sign Out</span>}
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
