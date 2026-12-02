import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { CalendarDays, Clapperboard, LayoutGrid, Ticket, Users } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Admin Dashboard',
        url: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Movie Catalog',
        url: '/admin/movies',
        icon: Clapperboard,
    },
    {
        title: 'Showtimes',
        url: '/dashboard#showtimes',
        icon: CalendarDays,
    },
    {
        title: 'Bookings',
        url: '/dashboard#bookings',
        icon: Ticket,
    },
    {
        title: 'My Bookings',
        url: '/my-bookings',
        icon: Users,
    },
    { title: 'Customer Site', url: '/', icon: Ticket },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
