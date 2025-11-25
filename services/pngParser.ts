/**
 * Reads a PNG file buffer and extracts the 'parameters' keyword from tEXt or iTXt chunks.
 * This is where Stable Diffusion webui stores generation metadata.
 */
export async function extractPngParameters(file: File): Promise<string | null> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const dataView = new DataView(arrayBuffer);
    const decoder = new TextDecoder('iso-8859-1'); // PNG tEXt uses Latin-1 usually
    const utf8Decoder = new TextDecoder('utf-8');

    // Check PNG signature
    if (dataView.getUint32(0) !== 0x89504e47 || dataView.getUint32(4) !== 0x0d0a1a0a) {
      console.warn("Not a valid PNG file");
      return null;
    }

    let offset = 8;
    const length = arrayBuffer.byteLength;

    while (offset < length) {
      // Chunk Length (4 bytes)
      const chunkLength = dataView.getUint32(offset);
      offset += 4;

      // Chunk Type (4 bytes)
      const chunkTypeBytes = new Uint8Array(arrayBuffer, offset, 4);
      const chunkType = String.fromCharCode(...chunkTypeBytes);
      offset += 4;

      // We only care about tEXt or iTXt
      if (chunkType === 'tEXt') {
        const chunkData = new Uint8Array(arrayBuffer, offset, chunkLength);
        const text = decoder.decode(chunkData);
        const [keyword, ...rest] = text.split('\0');
        
        if (keyword === 'parameters') {
          return rest.join('\0'); // Return the value part
        }
      } else if (chunkType === 'iTXt') {
        // iTXt structure: Keyword (null) CompFlag CompMethod LangTag (null) TransKeyword (null) Text
        // This is simplified extraction
        const chunkData = new Uint8Array(arrayBuffer, offset, chunkLength);
        // Find the first null separator for keyword
        let nullIndex = -1;
        for(let i=0; i<chunkLength; i++) {
           if(chunkData[i] === 0) {
               nullIndex = i;
               break;
           }
        }
        
        if (nullIndex !== -1) {
            const keyword = decoder.decode(chunkData.slice(0, nullIndex));
            if (keyword === 'parameters') {
                // iTXt text is UTF-8. 
                // Skip compression flag (1), method (1), lang tag (variable), trans keyword (variable)
                // For SD metadata, it's usually uncompressed text after the headers.
                // A safe hack for "parameters" is to search for the text content start 
                // which usually follows a specific pattern or just decode the whole thing and search.
                // However, strictly:
                let pointer = nullIndex + 1; // skip null
                pointer += 1; // compression flag
                pointer += 1; // compression method
                
                // skip lang tag
                while(pointer < chunkLength && chunkData[pointer] !== 0) pointer++;
                pointer++; // skip null
                
                // skip translated keyword
                while(pointer < chunkLength && chunkData[pointer] !== 0) pointer++;
                pointer++; // skip null
                
                const textData = chunkData.slice(pointer);
                return utf8Decoder.decode(textData);
            }
        }
      }

      // Move past data and CRC (4 bytes)
      offset += chunkLength + 4;
    }

    return null;
  } catch (error) {
    console.error("Error parsing PNG:", error);
    return null;
  }
}

/**
 * Parses the raw "parameters" string from SD to get just the Positive Prompt.
 * SD Format usually:
 * Positive Prompt text...
 * Negative prompt: ...
 * Steps: 20, Sampler: ...
 */
export function extractPositivePrompt(parameters: string): string {
  if (!parameters) return "";

  // Split by "Negative prompt:" to isolate positive
  let positive = parameters.split(/Negative prompt:/i)[0];

  // If no negative prompt, it might jump straight to "Steps: "
  if (positive === parameters) {
     positive = parameters.split(/Steps: \d+/i)[0];
  }

  return positive.trim();
}