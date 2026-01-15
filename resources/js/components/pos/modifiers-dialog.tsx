import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Check, Layers } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface Modifier {
    id: number;
    name: string;
    price: string;
}

interface CartItem {
    id: number;
    name: string;
    selectedModifiers: number[];
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    item: CartItem | null;
    modifiers: Modifier[];
    onSave: (modifiers: number[]) => void;
}

export function ModifiersDialog({ open, onOpenChange, item, modifiers, onSave }: Props) {
    const [selected, setSelected] = useState<number[]>([]);

    useEffect(() => {
        if (open && item) {
            setSelected([...item.selectedModifiers]);
        } else {
            setSelected([]);
        }
    }, [open, item]);

    const toggleModifier = (id: number) => {
        setSelected(prev => 
            prev.includes(id) 
                ? prev.filter(m => m !== id) 
                : [...prev, id]
        );
    };

    const handleSave = () => {
        onSave(selected);
        onOpenChange(false);
    };

    if (!item) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Layers className="w-5 h-5" /> Manage Modifiers
                    </DialogTitle>
                    <DialogDescription>
                        Select modifiers for <span className="font-bold text-foreground">{item.name}</span>
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="h-[300px] pr-4">
                    <div className="grid grid-cols-2 gap-2">
                        {modifiers.map(modifier => {
                            const isSelected = selected.includes(modifier.id);
                            return (
                                <div 
                                    key={modifier.id}
                                    className={cn(
                                        "cursor-pointer border rounded-md p-3 flex justify-between items-center transition-all",
                                        isSelected 
                                            ? "bg-primary/10 border-primary shadow-sm" 
                                            : "hover:bg-muted/50 border-border"
                                    )}
                                    onClick={() => toggleModifier(modifier.id)}
                                >
                                    <div className="flex flex-col">
                                        <span className={cn("text-sm font-medium", isSelected ? "text-primary font-bold" : "")}>
                                            {modifier.name}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            +${parseFloat(modifier.price).toFixed(2)}
                                        </span>
                                    </div>
                                    {isSelected && (
                                        <div className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center">
                                            <Check className="w-3 h-3" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} className="font-bold">
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
