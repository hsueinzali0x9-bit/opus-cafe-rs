import { Button } from "@/components/ui/button";
import { Delete, Eraser } from "lucide-react";

interface NumpadProps {
    onInput: (value: string) => void;
    onClear: () => void;
    onBackspace: () => void;
    className?: string;
}

export function Numpad({ onInput, onClear, onBackspace, className }: NumpadProps) {
    const buttons = [
        ['1', '2', '3'],
        ['4', '5', '6'],
        ['7', '8', '9'],
        ['.', '0', 'C']
    ];

    return (
        <div className={`grid grid-cols-3 gap-2 ${className}`}>
            {buttons.map((row, rowIndex) => (
                row.map((btn) => {
                    if (btn === 'C') {
                        return (
                            <Button 
                                key="clear" 
                                variant="destructive" 
                                className="h-14 text-xl font-bold" 
                                onClick={onBackspace}
                                onDoubleClick={onClear}
                            >
                                <Delete className="w-6 h-6" />
                            </Button>
                        );
                    }
                    return (
                        <Button
                            key={btn}
                            variant="secondary"
                            className="h-14 text-2xl font-bold bg-muted/50 hover:bg-muted"
                            onClick={() => onInput(btn)}
                        >
                            {btn}
                        </Button>
                    );
                })
            ))}
        </div>
    );
}
