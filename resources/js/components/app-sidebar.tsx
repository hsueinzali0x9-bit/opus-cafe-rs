import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as categoriesIndex } from '@/actions/App/Http/Controllers/CategoryController';
import { index as productsIndex } from '@/actions/App/Http/Controllers/ProductController';
import { index as customersIndex } from '@/actions/App/Http/Controllers/CustomerController';
import { index as suppliersIndex } from '@/actions/App/Http/Controllers/SupplierController';
import { index as posIndex } from '@/actions/App/Http/Controllers/POSController';
import { index as ordersIndex } from '@/actions/App/Http/Controllers/OrderController';
import { index as purchasesIndex } from '@/actions/App/Http/Controllers/PurchaseController';
import { index as kdsIndex } from '@/actions/App/Http/Controllers/KDSController';
import { index as reservationsIndex } from '@/actions/App/Http/Controllers/ReservationController';
import { index as settingsIndex } from '@/actions/App/Http/Controllers/SettingController';
import { index as ingredientsIndex } from '@/actions/App/Http/Controllers/IngredientController';
import { index as modifiersIndex } from '@/actions/App/Http/Controllers/ModifierController';
import { index as reportsIndex } from '@/actions/App/Http/Controllers/ReportsController';

import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BookOpen, Folder, LayoutGrid, Tags, Package, Users, Truck, ShoppingCart, FileText, ShoppingBag, Monitor, Settings, Utensils, Wheat, BarChart3, CalendarDays } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'POS',
        href: posIndex(),
        icon: ShoppingCart,
    },

    {
        title: 'Orders',
        href: ordersIndex(),
        icon: FileText,
    },
    {
        title: 'Reservations',
        href: reservationsIndex(),
        icon: CalendarDays,
    },
    {
        title: 'Monitors',
        href: kdsIndex(),
        icon: Monitor,
    },
    {
        title: 'Reports',
        href: reportsIndex(),
        icon: BarChart3,
    },
    {
        title: 'Purchases',
        href: purchasesIndex(),
        icon: ShoppingBag,
    },
    {
        title: 'Categories',
        href: categoriesIndex(),
        icon: Tags,
    },
    {
        title: 'Products',
        href: productsIndex(),
        icon: Package,
    },
    {
        title: 'Ingredients',
        href: ingredientsIndex(),
        icon: Wheat,
    },
    {
        title: 'Modifiers',
        href: modifiersIndex(),
        icon: Utensils,
    },
    {
        title: 'Customers',
        href: customersIndex(),
        icon: Users,
    },
    {
        title: 'Suppliers',
        href: suppliersIndex(),
        icon: Truck,
    },
    {
        title: 'Settings',
        href: settingsIndex(),
        icon: Settings,
    }
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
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
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
