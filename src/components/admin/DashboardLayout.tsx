import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Sidebar, SidebarContent, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import {
  Fish,
  LayoutDashboard,
  Database,
  Brain,
  Eye,
  LogOut,
  User,
  Menu,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const DashboardLayout = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'datasets', label: 'Datasets', icon: Database, path: '/dashboard/datasets' },
    { id: 'models', label: 'Models', icon: Brain, path: '/dashboard/models' },
    { id: 'predictions', label: 'Predictions', icon: Eye, path: '/dashboard/predictions' },
  ];

  const handleNavigation = (path: string, id: string) => {
    setActiveTab(id);
    navigate(path);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar className="border-r">
          <SidebarContent>
            <div className="flex h-full flex-col">
              {/* Header */}
              <div className="flex items-center gap-2 p-6 border-b">
                <Fish className="h-8 w-8 text-primary" />
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold">Fish ML Admin</h1>
                  <p className="text-xs text-muted-foreground">Classification Dashboard</p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 p-4 space-y-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Button
                      key={item.id}
                      variant={activeTab === item.id ? 'default' : 'ghost'}
                      className={cn(
                        'w-full justify-start',
                        activeTab === item.id && 'bg-primary text-primary-foreground'
                      )}
                      onClick={() => handleNavigation(item.path, item.id)}
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {item.label}
                    </Button>
                  );
                })}
              </nav>

              {/* User Menu */}
              <div className="p-4 border-t">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="w-full justify-start">
                      <Avatar className="mr-2 h-6 w-6">
                        <AvatarFallback>
                          {user?.email?.charAt(0).toUpperCase() || 'A'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm truncate">{user?.email}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem>
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </SidebarContent>
        </Sidebar>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <header className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center gap-4">
              <SidebarTrigger>
                <Menu className="h-5 w-5" />
              </SidebarTrigger>
              <h2 className="text-xl font-semibold capitalize">{activeTab}</h2>
            </div>
          </header>

          <main className="flex-1 p-6 bg-muted/50">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;