"use client";

import { useRfpAgent } from "@/hooks/use-rfp-agent";
import { Chat } from "@/components/chat";
import { RfpCanvas } from "@/components/rfp-canvas";
import { ChatMessage } from "@/lib/types";
import { AppUsage } from "@/lib/usage";
import { VisibilityType } from "@/components/visibility-selector";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useWindowSize } from "usehooks-ts";

interface RfpLayoutProps {
    id: string;
    initialMessages: ChatMessage[];
    initialChatModel: string;
    initialVisibilityType: VisibilityType;
    isReadonly: boolean;
    autoResume: boolean;
    initialLastContext?: AppUsage;
}

export function RfpLayout(props: RfpLayoutProps) {
    const { width: windowWidth } = useWindowSize();
    const isMobile = windowWidth > 0 && windowWidth < 768;
    console.log("RfpLayout render. Width:", windowWidth, "isMobile:", isMobile);

    const {
        messages,
        setMessages,
        sendMessage,
        status,
        stop,
        regenerate,
        input,
        setInput,
        agentState
    } = useRfpAgent({
        id: props.id,
        initialMessages: props.initialMessages,
    });

    if (isMobile) {
        return (
            <div className="flex flex-col h-dvh">
                <div className="flex-1 overflow-hidden">
                    <Chat
                        {...props}
                        messages={messages}
                        setMessages={setMessages}
                        input={input}
                        setInput={setInput}
                        sendMessage={sendMessage}
                        status={status}
                        stop={stop}
                        regenerate={regenerate}
                    />
                </div>
                {/* Mobile Canvas View could be a drawer or tab, for now hidden or below */}
            </div>
        )
    }

    return (
        <ResizablePanelGroup direction="horizontal" className="h-dvh w-full rounded-lg border">
            <ResizablePanel defaultSize={40} minSize={30}>
                <Chat
                    {...props}
                    messages={messages}
                    setMessages={setMessages}
                    input={input}
                    setInput={setInput}
                    sendMessage={sendMessage}
                    status={status}
                    stop={stop}
                    regenerate={regenerate}
                />
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize={60}>
                <RfpCanvas state={agentState} />
            </ResizablePanel>
        </ResizablePanelGroup>
    );
}
