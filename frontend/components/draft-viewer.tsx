import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { extractTextContent } from "@/lib/utils/content-extractor";

interface DraftViewerProps {
    draft: string;
}

export function DraftViewer({ draft }: DraftViewerProps) {
    // Ensure draft is always a string, even if passed as object
    const draftText = typeof draft === 'string' ? draft : extractTextContent(draft);

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle>Live Proposal Draft</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0">
                <ScrollArea className="h-[calc(100vh-200px)] p-6">
                    <div className="prose dark:prose-invert max-w-none">
                        {draftText ? (
                            <ReactMarkdown>{draftText}</ReactMarkdown>
                        ) : (
                            <div className="text-muted-foreground italic">
                                Waiting for initial draft...
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
