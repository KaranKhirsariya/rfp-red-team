import { AgentState } from "@/lib/types";
import { DraftViewer } from "./draft-viewer";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";

interface RfpCanvasProps {
    state: AgentState | null;
}

export function RfpCanvas({ state }: RfpCanvasProps) {
    // Debug logging
    console.log('RfpCanvas state:', state);
    console.log('Score value:', state?.score, 'Type:', typeof state?.score);

    if (!state) {
        return (
            <div className="flex h-full items-center justify-center text-muted-foreground">
                <p>Start a conversation to generate a proposal.</p>
            </div>
        );
    }

    return (
        <div className="flex h-full flex-col gap-4 p-4">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Live Proposal Canvas</h2>
                {state.score > 0 && (
                    <Badge variant={state.score >= 80 ? "default" : "destructive"} className="text-md px-3 py-1">
                        Score: {state.score}/100
                    </Badge>
                )}
            </div>

            <Tabs defaultValue="draft" className="flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="draft">Current Draft (Rev {state.revision_count})</TabsTrigger>
                    <TabsTrigger value="critiques">Critique History</TabsTrigger>
                </TabsList>

                <TabsContent value="draft" className="flex-1 overflow-hidden rounded-md border bg-background">
                    <ScrollArea className="h-full p-4">
                        {state.current_draft ? (
                            <DraftViewer draft={state.current_draft} />
                        ) : (
                            <p className="text-center text-muted-foreground mt-10">Waiting for draft...</p>
                        )}
                    </ScrollArea>
                </TabsContent>

                <TabsContent value="critiques" className="flex-1 overflow-hidden">
                    <ScrollArea className="h-full">
                        <div className="flex flex-col gap-4">
                            {state.critique_history?.map((critique: string, i: number) => (
                                <Card key={i}>
                                    <CardHeader>
                                        <CardTitle className="text-sm font-medium">Critique Round {i + 1}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="prose prose-sm dark:prose-invert">
                                            <DraftViewer draft={critique} />
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            {(!state.critique_history || state.critique_history.length === 0) && (
                                <p className="text-center text-muted-foreground mt-10">No critiques yet.</p>
                            )}
                        </div>
                    </ScrollArea>
                </TabsContent>
            </Tabs>
        </div>
    );
}
