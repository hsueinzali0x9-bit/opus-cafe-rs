import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Head, useForm, Link } from '@inertiajs/react';
import { Coffee, ChevronLeft, Calendar, Users, Phone, Mail, User, Clock } from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors, recentlySuccessful } = useForm({
        name: '',
        email: '',
        phone: '',
        reservation_date: '',
        reservation_time: '',
        party_size: 2,
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/reservations');
    };

    return (
        <>
            <Head title="Make a Reservation - Opus Cafe" />
            <div className="min-h-screen bg-[#FDFDFC] dark:bg-[#0a0a0a] text-[#1b1b18] dark:text-[#EDEDEC] font-['Instrument_Sans']">
                <header className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full border-b border-sidebar-border/50">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="bg-primary p-2 rounded-lg text-primary-foreground">
                            <Coffee className="w-6 h-6" />
                        </div>
                        <span className="text-xl font-bold tracking-tight uppercase">Opus Cafe</span>
                    </Link>
                    <Link href="/">
                        <Button variant="ghost" size="sm">
                            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Home
                        </Button>
                    </Link>
                </header>

                <main className="max-w-2xl mx-auto px-6 py-12">
                    <div className="text-center mb-10">
                        <h1 className="text-4xl font-bold tracking-tight mb-2">Book a Table</h1>
                        <p className="text-muted-foreground">Join us for a specialty coffee and fresh pastries.</p>
                    </div>

                    {recentlySuccessful ? (
                        <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-8 text-center">
                            <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Coffee className="w-8 h-8" />
                            </div>
                            <h2 className="text-2xl font-bold mb-2">Reservation Received!</h2>
                            <p className="text-muted-foreground mb-6">
                                Thank you, {data.name}. We've received your request for {data.party_size} people on {data.reservation_date} at {data.reservation_time}.
                            </p>
                            <Link href="/">
                                <Button>Return Home</Button>
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="bg-white dark:bg-sidebar p-8 rounded-2xl border border-sidebar-border shadow-sm space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="flex items-center gap-2">
                                        <User className="w-4 h-4" /> Name
                                    </Label>
                                    <Input 
                                        id="name" 
                                        value={data.name} 
                                        onChange={e => setData('name', e.target.value)} 
                                        placeholder="John Doe"
                                        required 
                                    />
                                    {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="flex items-center gap-2">
                                        <Mail className="w-4 h-4" /> Email
                                    </Label>
                                    <Input 
                                        id="email" 
                                        type="email" 
                                        value={data.email} 
                                        onChange={e => setData('email', e.target.value)} 
                                        placeholder="john@example.com"
                                        required 
                                    />
                                    {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="flex items-center gap-2">
                                        <Phone className="w-4 h-4" /> Phone Number
                                    </Label>
                                    <Input 
                                        id="phone" 
                                        value={data.phone} 
                                        onChange={e => setData('phone', e.target.value)} 
                                        placeholder="+1 (555) 000-0000"
                                        required 
                                    />
                                    {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="party_size" className="flex items-center gap-2">
                                        <Users className="w-4 h-4" /> Party Size
                                    </Label>
                                    <Input 
                                        id="party_size" 
                                        type="number" 
                                        min="1" 
                                        max="50"
                                        value={data.party_size} 
                                        onChange={e => setData('party_size', parseInt(e.target.value))} 
                                        required 
                                    />
                                    {errors.party_size && <p className="text-sm text-red-500">{errors.party_size}</p>}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="reservation_date" className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" /> Date
                                    </Label>
                                    <Input 
                                        id="reservation_date" 
                                        type="date" 
                                        value={data.reservation_date} 
                                        onChange={e => setData('reservation_date', e.target.value)} 
                                        required 
                                    />
                                    {errors.reservation_date && <p className="text-sm text-red-500">{errors.reservation_date}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="reservation_time" className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" /> Time
                                    </Label>
                                    <Input 
                                        id="reservation_time" 
                                        type="time" 
                                        value={data.reservation_time} 
                                        onChange={e => setData('reservation_time', e.target.value)} 
                                        required 
                                    />
                                    {errors.reservation_time && <p className="text-sm text-red-500">{errors.reservation_time}</p>}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="notes">Special Requests (Optional)</Label>
                                <Textarea 
                                    id="notes" 
                                    value={data.notes} 
                                    onChange={e => setData('notes', e.target.value)} 
                                    placeholder="Any allergies or special occasions?"
                                    className="min-h-[100px]"
                                />
                                {errors.notes && <p className="text-sm text-red-500">{errors.notes}</p>}
                            </div>

                            <Button type="submit" className="w-full h-12 text-lg" disabled={processing}>
                                {processing ? 'Submitting...' : 'Confirm Reservation'}
                            </Button>
                        </form>
                    )}
                </main>

                <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-sidebar-border/50 text-center text-sm text-muted-foreground">
                    <p>© 2026 Opus Cafe. All rights reserved.</p>
                </footer>
            </div>
        </>
    );
}
