import { dashboard, login } from '@/routes';
import { create as reservationsCreate } from '@/actions/App/Http/Controllers/ReservationController';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Coffee, ShoppingBag, BarChart3, ShieldCheck, Clock, CalendarDays, ArrowRight, Utensils, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Opus Cafe - Smart POS System">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>
            <div className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#1C1917] dark:bg-[#0C0A09] dark:text-[#F5F5F4] font-['Instrument_Sans']">
                {/* Navigation */}
                <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <div className="px-6 h-16 flex items-center justify-between max-w-7xl mx-auto w-full">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary/10 p-2 rounded-lg text-primary">
                                <Coffee className="w-5 h-5" />
                            </div>
                            <span className="text-xl font-bold tracking-tight uppercase">Opus Cafe</span>
                        </div>
                        <nav className="flex items-center gap-4">
                            {!auth.user && (
                                <Link href={reservationsCreate().url}>
                                    <Button variant="ghost" className="font-medium">Book a Table</Button>
                                </Link>
                            )}
                            {auth.user ? (
                                <Link href={dashboard()}>
                                    <Button variant="default" className="font-medium">Go to Dashboard</Button>
                                </Link>
                            ) : (
                                <Link href={login()}>
                                    <Button variant="outline" className="font-medium">Log in</Button>
                                </Link>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="flex-1">
                    {/* Hero Section */}
                    <section className="relative px-6 py-24 lg:py-32 max-w-7xl mx-auto overflow-hidden">
                        <div className="absolute inset-0 -z-10 mx-0 max-w-none overflow-hidden">
                            <div className="absolute left-1/2 top-0 ml-[-38rem] h-[25rem] w-[81.25rem] dark:opacity-10 opacity-20">
                                <div className="absolute inset-0 bg-gradient-to-r from-[#D97706] to-[#92400E] [mask-image:radial-gradient(farthest-side_at_top,white,transparent)]"></div>
                            </div>
                        </div>

                        <div className="text-center space-y-8">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 text-sm font-medium border border-orange-100 dark:border-orange-900/50 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-1000">
                                <Zap className="w-3.5 h-3.5 fill-current" />
                                <span>Opus Precision v2.0 is here</span>
                            </div>
                            
                            <h1 className="text-5xl md:text-7xl font-bold tracking-tight max-w-4xl mx-auto leading-[1.1] animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
                                Crafting the perfect <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-700 dark:from-orange-400 dark:to-amber-500">Coffee Experience</span>
                            </h1>
                            
                            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
                                A modern, all-in-one POS system designed specifically for coffee shops and bakeries. 
                                Seamlessly manage orders, inventory, and reservations.
                            </p>
                            
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
                                {auth.user ? (
                                    <Link href={dashboard()}>
                                        <Button size="lg" className="h-12 px-8 text-base bg-orange-600 hover:bg-orange-700 text-white shadow-lg shadow-orange-600/20">
                                            Enter Dashboard <ArrowRight className="ml-2 w-4 h-4" />
                                        </Button>
                                    </Link>
                                ) : (
                                    <Link href={reservationsCreate().url}>
                                        <Button size="lg" className="h-12 px-8 text-base bg-orange-600 hover:bg-orange-700 text-white shadow-lg shadow-orange-600/20">
                                            <CalendarDays className="mr-2 w-5 h-5" /> Book a Table
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Features Grid */}
                    <section className="py-24 px-6 bg-white dark:bg-neutral-900 border-y border-neutral-200 dark:border-neutral-800">
                        <div className="max-w-7xl mx-auto">
                            <div className="grid md:grid-cols-3 gap-12">
                                <div className="group space-y-4">
                                    <div className="w-12 h-12 bg-orange-50 dark:bg-orange-950/30 rounded-2xl flex items-center justify-center text-orange-600 dark:text-orange-400 group-hover:scale-110 transition-transform duration-300">
                                        <ShoppingBag className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold">Intuitive Point of Sale</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Designed for the rush. Process orders rapidly with a touch-friendly interface that keeps your line moving.
                                    </p>
                                </div>
                                <div className="group space-y-4">
                                    <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/30 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-300">
                                        <BarChart3 className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold">Real-time Analytics</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Know your numbers. Track revenue, best-sellers, and peak hours instantly from any device.
                                    </p>
                                </div>
                                <div className="group space-y-4">
                                    <div className="w-12 h-12 bg-green-50 dark:bg-green-950/30 rounded-2xl flex items-center justify-center text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform duration-300">
                                        <Utensils className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold">Smart Inventory</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Never run out of beans. Ingredients are automatically deducted with every sale, keeping stock precise.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Stats & Trust */}
                    <section className="py-24 px-6 max-w-7xl mx-auto">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <div className="space-y-8">
                                <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                                    Trusted by the best cafes in town.
                                </h2>
                                <p className="text-lg text-muted-foreground">
                                    We handle the technology so you can focus on brewing the perfect cup. 
                                    Reliable, secure, and built for growth.
                                </p>
                                <div className="grid gap-4">
                                    {[
                                        'Instant order processing',
                                        'Secure payment integration',
                                        'Customer loyalty tracking',
                                        'Detailed daily reports'
                                    ].map((feature, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                            </div>
                                            <span className="font-medium">{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-tr from-orange-100 to-amber-50 dark:from-orange-950/20 dark:to-amber-900/10 rounded-3xl transform rotate-3 scale-95 opacity-70"></div>
                                <div className="relative bg-card border border-border rounded-2xl p-8 shadow-2xl">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="space-y-1">
                                            <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Total Revenue</div>
                                            <div className="text-3xl font-bold">$12,450.00</div>
                                        </div>
                                        <div className="p-3 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl">
                                            <BarChart3 className="w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                            <div className="h-full bg-orange-500 w-[75%]"></div>
                                        </div>
                                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                            <div className="h-full bg-orange-400 w-[60%]"></div>
                                        </div>
                                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                            <div className="h-full bg-orange-300 w-[45%]"></div>
                                        </div>
                                    </div>
                                    <div className="mt-8 flex items-center justify-between text-sm">
                                        <div className="flex -space-x-2">
                                            {[1,2,3].map(i => (
                                                <div key={i} className="w-8 h-8 rounded-full bg-secondary border-2 border-background flex items-center justify-center text-xs font-bold">
                                                    U{i}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="text-muted-foreground">Active Staff Members</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-border bg-muted/30 py-12 px-6">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary/10 p-1.5 rounded-lg text-primary">
                                <Coffee className="w-4 h-4" />
                            </div>
                            <span className="font-bold uppercase tracking-wider text-sm">Opus Cafe</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                            © 2026 Opus Cafe. Crafted for coffee lovers.
                        </div>
                        <div className="flex gap-8 text-sm font-medium text-muted-foreground">
                            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
                            <a href="#" className="hover:text-primary transition-colors">Terms</a>
                            <a href="#" className="hover:text-primary transition-colors">Contact</a>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}