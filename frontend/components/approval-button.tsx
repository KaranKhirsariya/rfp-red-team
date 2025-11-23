import React from 'react';
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

interface ApprovalButtonProps {
    threadId: string;
    onApprove: () => void;
    disabled?: boolean;
}

export function ApprovalButton({ threadId, onApprove, disabled }: ApprovalButtonProps) {
    const handleApprove = async () => {
        try {
            await api.resume(threadId, true);
            onApprove();
        } catch (error) {
            console.error("Failed to approve:", error);
        }
    };

    return (
        <Button
            onClick={handleApprove}
            disabled={disabled}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
        >
            Approve & Finalize
        </Button>
    );
}
