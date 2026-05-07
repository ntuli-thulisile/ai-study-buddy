import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import fs from 'fs/promises';
import path from 'path';

export async function extractText(filePath: string, fileType: string): Promise<string> {
  const absolutePath = path.join(process.cwd(), 'public', filePath);
  
  try {
    const buffer = await fs.readFile(absolutePath);

    if (fileType.includes('pdf')) {
      const data = await pdf(buffer);
      return data.text;
    } else if (fileType.includes('officedocument.wordprocessingml.document') || fileType.includes('msword')) {
      const data = await mammoth.extractRawText({ buffer });
      return data.value;
    } else if (fileType.includes('text/plain')) {
      return buffer.toString('utf-8');
    } else {
      // Fallback for other types
      return buffer.toString('utf-8').substring(0, 50000);
    }
  } catch (error) {
    console.error('Error extracting text:', error);
    throw new Error('Failed to extract text from file');
  }
}
