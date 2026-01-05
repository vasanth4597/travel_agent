import React, { useMemo } from 'react';
import clsx from 'clsx';
import { User, Bot } from 'lucide-react';
import TransportCard from './TransportCard';

export default function MessageBubble({ role, content, onBook, hideWidgets = false }) {
    const isUser = role === 'user';

    // Parse content for Widget JSON
    const { text, widgetData } = useMemo(() => {
        // 1. Try finding markdown JSON block
        const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);

        let foundData = null;
        let cleanText = content;

        if (jsonMatch) {
            try {
                foundData = JSON.parse(jsonMatch[1]);
                cleanText = content.replace(jsonMatch[0], '').trim();
            } catch (e) { console.error("JSON Parse Error", e); }
        }

        // 2. If no markdown, looks for a raw WIDGET_DATA block pattern if the agent leaked it
        if (!foundData) {
            const rawMatch = content.match(/{[\s\S]*"WIDGET_DATA"[\s\S]*}/);
            if (rawMatch) {
                try {
                    foundData = JSON.parse(rawMatch[0]);
                    // Try to remove it from text if it was embedded
                    cleanText = content.replace(rawMatch[0], '').trim();
                } catch (e) { }
            }
        }

        const finalData = foundData ? (foundData.WIDGET_DATA || foundData) : null;
        return { text: cleanText, widgetData: finalData };
    }, [content]);

    return (
        <div className={clsx("flex gap-3 mb-6", isUser ? "flex-row-reverse" : "flex-row")}>
            <div className={clsx(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                isUser ? "bg-gray-900 text-white" : "bg-blue-600 text-white"
            )}>
                {isUser ? <User size={16} /> : <Bot size={16} />}
            </div>

            <div className={clsx("max-w-[80%] flex flex-col gap-2", isUser ? "items-end" : "items-start")}>
                <div className={clsx(
                    "p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-sm",
                    isUser ? "bg-gray-900 text-white rounded-tr-none" : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
                )}>
                    {text || content}
                </div>

                {!hideWidgets && widgetData && Array.isArray(widgetData) && (
                    <div className="flex flex-col gap-2 mt-2 w-full">
                        {widgetData.map((item, idx) => (
                            <TransportCard key={idx} option={item} onBook={onBook} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
