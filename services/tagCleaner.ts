/**
 * Cleans a raw prompt string into a formatted array of tags.
 */
export function cleanTags(
    rawPrompt: string, 
    blacklistStr: string, 
    triggerWord: string, 
    useTriggerWord: boolean
): string[] {
    if (!rawPrompt) return useTriggerWord && triggerWord ? [triggerWord] : [];

    // 1. Remove LoRA references <lora:filename:multiplier>
    let text = rawPrompt.replace(/<lora:[^>]+>/gi, '');

    // 2. Remove Weights syntax
    // Handling (word:1.2), [word], ((word))
    // We loop until no more brackets/parens with weight syntax exist to handle nesting roughly
    // Or we simply strip all grouping characters which is safer for a tagging dataset
    // Strategy: Replace (word:number) with word, Replace [word] with word.
    
    // Remove (tag:1.x) style weights
    // Match parens containing content, then a colon, then numbers/dots
    let prevText = '';
    while (text !== prevText) {
        prevText = text;
        // Replace (content:1.2) -> content
        text = text.replace(/\(([^:)]+)(?::[\d.]+)?\)/g, '$1');
        // Replace [content] -> content
        text = text.replace(/\[([^\]]+)\]/g, '$1');
    }
    
    // Final cleanup of any stray parens/brackets that didn't match the strict weight pattern
    // (e.g. if someone just used ((masterpiece)))
    text = text.replace(/[(){}[\]]/g, '');

    // 3. Split by comma to get individual tags
    let tags = text.split(',').map(t => t.trim()).filter(t => t.length > 0);

    // 4. Blacklist filtering
    const blacklist = blacklistStr.split(',').map(b => b.trim().toLowerCase()).filter(b => b.length > 0);
    if (blacklist.length > 0) {
        tags = tags.filter(tag => !blacklist.includes(tag.toLowerCase()));
    }

    // 5. Unique tags (optional but good practice)
    tags = [...new Set(tags)];

    // 6. Insert Trigger Word
    if (useTriggerWord && triggerWord.trim()) {
        const trigger = triggerWord.trim();
        // Remove existing occurrence if any to avoid dupe, then prepend
        tags = tags.filter(t => t.toLowerCase() !== trigger.toLowerCase());
        tags.unshift(trigger);
    }

    return tags;
}