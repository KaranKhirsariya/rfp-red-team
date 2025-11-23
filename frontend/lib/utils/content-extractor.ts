/**
 * Safely extracts text content from various response formats.
 * Handles strings, objects with text properties, and arrays of content blocks.
 */
export function extractTextContent(content: any): string {
    // Already a string
    if (typeof content === 'string') {
        return content;
    }

    // Array of content blocks (structured content)
    if (Array.isArray(content)) {
        const textParts: string[] = [];
        for (const item of content) {
            if (typeof item === 'string') {
                textParts.push(item);
            } else if (item && typeof item === 'object') {
                // Check for common text properties
                if ('text' in item && typeof item.text === 'string') {
                    textParts.push(item.text);
                } else if ('content' in item && typeof item.content === 'string') {
                    textParts.push(item.content);
                }
            }
        }
        return textParts.join('\n');
    }

    // Object with text property
    if (content && typeof content === 'object') {
        if ('text' in content && typeof content.text === 'string') {
            return content.text;
        }
        if ('content' in content && typeof content.content === 'string') {
            return content.content;
        }
    }

    // Fallback: convert to string
    return String(content || '');
}
