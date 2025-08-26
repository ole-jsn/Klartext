import { APIResponse } from '../types';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const API_KEY = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;

// Small helper to POST to OpenRouter with retries for transient 5xx errors
async function postOpenRouterWithRetry(payload: any, maxAttempts = 3): Promise<Response> {
  let attempt = 0;
  let lastError: any = null;

  while (attempt < maxAttempts) {
    try {
      const resp = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (resp.ok) return resp;

      // Read response body for logging
      const text = await resp.text();
      // Retry on server errors (5xx)
      if (resp.status >= 500 && resp.status < 600) {
        lastError = new Error(`OpenRouter ${resp.status}: ${text}`);
        console.warn(`OpenRouter transient error (attempt ${attempt + 1}/${maxAttempts}):`, resp.status, text);
        // Backoff
        await new Promise(r => setTimeout(r, 250 * Math.pow(2, attempt)));
        attempt++;
        continue;
      }

      // Non-retryable error: attach body and throw
      console.error('OpenRouter error response:', resp.status, text);
      throw new Error(`API request failed: ${resp.status} ${text}`);
    } catch (err) {
      lastError = err;
      // Network or fetch error: retry
      console.warn(`OpenRouter fetch error (attempt ${attempt + 1}/${maxAttempts}):`, err);
      await new Promise(r => setTimeout(r, 250 * Math.pow(2, attempt)));
      attempt++;
    }
  }

  throw lastError;
}

// Helper function to clean text output
const cleanText = (text: string): string => {
  return text
    // Remove common prefixes
    .replace(/^(Korrigiert:|Korrigierter Text:|Rechtschreibung:|Korrektur:|Übersetzung:|Translation:|Alternative Formulierungen?:|Formulierung \d+:|Variante \d+:|Version \d+:)\s*/i, '')
    // Remove leading/trailing quotes
    .replace(/^["'`]+|["'`]+$/g, '')
    // Remove numbered list prefixes
    .replace(/^\d+\.\s*/, '')
    // Clean up extra whitespace
    .trim();
};

// Split variant blocks flexibly: prefer explicit '---VARIANTE---', fall back to '---' lines
const splitVariants = (text: string): string[] => {
  if (!text) return [];
  // Try explicit marker first
  let parts = text.split(/---VARIANTE---/i).map(p => p.trim()).filter(Boolean);
  if (parts.length > 1) return parts;

  // Try newline-delimited dashed separator
  parts = text.split(/\n-{3,}\n/).map(p => p.trim()).filter(Boolean);
  if (parts.length > 1) return parts;

  // Try any sequence of three or more dashes
  parts = text.split(/-{3,}/).map(p => p.trim()).filter(Boolean);
  return parts;
};

export const generateWritingAssistance = async (input: string): Promise<APIResponse> => {
  try {
    const payload = {
      model: 'deepseek/deepseek-r1:free',
      messages: [
        {
          role: 'user',
          content: `Bitte korrigiere diesen Text nur auf Rechtschreibfehler und gib ausschließlich den korrigierten Text zurück, ohne jede Einleitung, Titel oder Anführungszeichen:\n\n${input}\n\n===TRENNER===\n\nFormuliere denselben korrigierten Text anschließend dreimal stilistisch um. Die Bedeutung muss exakt gleich bleiben. Trenne die drei Versionen mit "---VARIANTE---" und gib sie ohne Nummerierung, Einleitung oder Anführungszeichen zurück.`
        }
      ],
      temperature: 0.3,
      max_tokens: 800,
    };

    const response = await postOpenRouterWithRetry(payload);

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';
    
    // Split by main separator first
    const mainParts = content.split('===TRENNER===').filter((part: string) => part.trim());
    
    let spelling = '';
    let formulations: string[] = [];
    
    if (mainParts.length >= 2) {
      // First part is spelling correction
      spelling = cleanText(mainParts[0]);
      
      // Second part contains formulations separated by variant markers
      const formulationText = mainParts[1];
      const variants = formulationText.split('---VARIANTE---').filter((part: string) => part.trim());
      
      formulations = variants
        .map((variant: string) => cleanText(variant))
        .filter((variant: string) => variant.length > 0)
        .slice(0, 3); // Take only first 3
    } else {
      // Fallback: use original input as spelling correction
      spelling = input;
      
      // Try to extract formulations from the entire content
      const variants = content.split('---VARIANTE---').filter((part: string) => part.trim());
      if (variants.length >= 3) {
        formulations = variants
          .map((variant: string) => cleanText(variant))
          .filter((variant: string) => variant.length > 0)
          .slice(0, 3);
      } else {
        // Final fallback: create three identical versions
        formulations = [input, input, input];
      }
    }
    
    // Ensure we have valid content
    if (!spelling || spelling.length === 0) {
      spelling = input;
    }
    
    // Ensure we have 3 formulations
    while (formulations.length < 3) {
      formulations.push(spelling);
    }
    
    return {
      spelling,
      formulations: formulations.slice(0, 3),
    };
  } catch (error) {
    console.error('API Error:', error);
    // Fallback response for demo purposes
    return {
      spelling: input,
      formulations: [input, input, input],
    };
  }
};

export const generateTranslation = async (
  input: string,
  sourceLanguage: string,
  targetLanguage: string
): Promise<APIResponse> => {
  try {
    const getLanguageName = (code: string): string => {
      const languageMap: Record<string, string> = {
        'de': 'Deutsch',
        'en': 'Englisch',
        'es': 'Spanisch',
        'fr': 'Französisch',
        'it': 'Italienisch',
        'pt': 'Portugiesisch',
        'ru': 'Russisch',
        'ja': 'Japanisch',
        'ko': 'Koreanisch',
        'zh': 'Chinesisch',
        'ar': 'Arabisch',
        'hi': 'Hindi',
      };
      return languageMap[code] || code;
    };

    const payload = {
      model: 'deepseek/deepseek-r1:free',
      messages: [
        {
          role: 'user',
          content: `Übersetze diesen Text von ${getLanguageName(sourceLanguage)} nach ${getLanguageName(targetLanguage)}. Gib nur die Übersetzung zurück, ohne Einleitung, Titel oder Anführungszeichen:\n\n${input}\n\n===TRENNER===\n\nErstelle anschließend drei verschiedene stilistische Varianten derselben Übersetzung mit exakt gleicher Bedeutung. Trenne die drei Versionen mit "---VARIANTE---" und gib sie ohne Nummerierung, Einleitung oder Anführungszeichen zurück.`
        }
      ],
      temperature: 0.3,
      max_tokens: 800,
    };

    const response = await postOpenRouterWithRetry(payload);

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';
    
    // Clean the entire content first to remove any system messages or prompts
    const cleanedContent = cleanText(content);
    
    // Split by main separator
    const mainParts = cleanedContent.split('===TRENNER===').filter(part => part.trim());
    
    let translation = '';
    let formulations: string[] = [];
    
    if (mainParts.length >= 2) {
      // First part is main translation
      translation = cleanText(mainParts[0]);
      
      // Second part contains formulations separated by variant markers
      const formulationText = mainParts[1];
      const variants = splitVariants(formulationText);

      formulations = variants
        .map((variant: string) => cleanText(variant))
        .filter((variant: string) => variant.length > 0)
        .slice(0, 3); // Take only first 3
    } else {
      // Try to extract translation from the entire cleaned content
      const variants = splitVariants(cleanedContent);

      if (variants.length >= 4) {
        // First variant is the main translation, rest are formulations
        translation = cleanText(variants[0]);
        formulations = variants
          .slice(1)
          .map((variant: string) => cleanText(variant))
          .filter((variant: string) => variant.length > 0)
          .slice(0, 3);
      } else if (variants.length >= 1) {
        // Use first variant as translation
        translation = cleanText(variants[0]);
        formulations = variants
          .slice(1)
          .map((variant: string) => cleanText(variant))
          .filter((variant: string) => variant.length > 0)
          .slice(0, 3);
        
        // Fill remaining formulations if needed
        while (formulations.length < 3) {
          formulations.push(translation);
        }
      } else {
        // Final fallback: use cleaned content as translation
        translation = cleanedContent || `[Übersetzung von "${input}" nach ${getLanguageName(targetLanguage)}]`;
        formulations = [translation, translation, translation];
      }
    }
    
    // Ensure we have valid content
    if (!translation || translation.length === 0) {
      translation = input; // Use original input as fallback
    }
    
    // Ensure we have 3 formulations
    while (formulations.length < 3) {
      formulations.push(translation);
    }
    
    return {
      translation,
      formulations: formulations.slice(0, 3),
    };
  } catch (error) {
    console.error('API Error:', error);
    // Fallback response for demo purposes
    const getLanguageName = (code: string): string => {
      const languageMap: Record<string, string> = {
        'de': 'Deutsch',
        'en': 'Englisch',
        'es': 'Spanisch',
        'fr': 'Französisch',
        'it': 'Italienisch',
        'pt': 'Portugiesisch',
        'ru': 'Russisch',
        'ja': 'Japanisch',
        'ko': 'Koreanisch',
        'zh': 'Chinesisch',
        'ar': 'Arabisch',
        'hi': 'Hindi',
      };
      return languageMap[code] || code;
    };
    
    return {
      translation: `[Übersetzung von "${input}" nach ${getLanguageName(targetLanguage)}]`,
      formulations: [`[Variante 1]`, `[Variante 2]`, `[Variante 3]`],
    };
  }
};