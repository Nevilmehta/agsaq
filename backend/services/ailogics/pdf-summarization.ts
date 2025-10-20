import { spawn } from 'child_process';
import path from 'path';

/**
 * Interface for the summary result returned by Python script
 */
interface SummaryResult {
  success: boolean;
  summary?: any;
  error?: string;
  raw_output?: string;
}

/**
 * Summarizes a PDF file using Python script and Gemini AI
 * @param pdfFilePath - Absolute path to the PDF file to summarize
 * @returns Promise containing the summary result
 */
export async function summarizePDF(pdfFilePath: string): Promise<SummaryResult> {
  return new Promise((resolve, reject) => {
    // Path to Python script (same directory as this TypeScript file)
    const pythonScriptPath = path.join(__dirname, 'pdf-summarization.py');
    
    // Use conda env Python (where packages are installed)
    const pythonPath = path.join(__dirname, 'env', 'Scripts', 'python.exe');
    
    console.log('📄 Starting PDF summarization...');
    console.log('   Python path:', pythonPath);
    console.log('   Python script:', pythonScriptPath);
    console.log('   PDF file:', pdfFilePath);
    
    // Spawn Python process with environment variables
    const pythonProcess = spawn(pythonPath, [pythonScriptPath, pdfFilePath], {
      env: {
        ...process.env,  // Pass all Node.js environment variables to Python
        GEMINI_API_KEY: process.env.GEMINI_API_KEY,
        GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
        AI_OUTPUT_FOLDER: process.env.AI_OUTPUT_FOLDER || 'file_extracted'
      }
    });

    let outputData = '';
    let errorData = '';

    // Collect stdout (JSON result from Python)
    pythonProcess.stdout.on('data', (data) => {
      outputData += data.toString();
    });

    // Collect stderr (logs from Python)
    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
      // Log Python output for debugging
      console.log('🐍 Python:', data.toString().trim());
    });

    // Handle process completion
    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        console.error('❌ Python process failed with code:', code);
        console.error('❌ Error output:', errorData);
        reject(new Error(`Python script failed with code ${code}: ${errorData}`));
        return;
      }

      try {
        // Parse JSON output from Python
        const result: SummaryResult = JSON.parse(outputData);
        
        if (result.success) {
          console.log('✅ PDF summarization completed successfully');
        } else {
          console.log('⚠️ PDF summarization returned with error:', result.error);
        }
        
        resolve(result);
      } catch (error: any) {
        console.error('❌ Failed to parse Python JSON output');
        console.error('❌ Output received:', outputData);
        reject(new Error(`Invalid JSON output from Python: ${error.message}`));
      }
    });

    // Handle process spawn errors
    pythonProcess.on('error', (error) => {
      console.error('❌ Failed to start Python process:', error);
      console.error('   Make sure Python is installed and in PATH');
      reject(new Error(`Failed to execute Python script: ${error.message}`));
    });
  });
}