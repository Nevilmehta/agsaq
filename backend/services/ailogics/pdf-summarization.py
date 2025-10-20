import os
import sys
import fitz  # PyMuPDF for PDFs
import json
from docx import Document
from google import generativeai as genai
import re
from dotenv import load_dotenv 

# Load .env file from backend folder
env_path = os.path.join(os.path.dirname(__file__), '..', '..', '.env')
load_dotenv(env_path)  # 👈 Add this

# ======================================
# CONFIGURATION - Read from environment
# ======================================
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")  # 🔹 Read from environment
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")  # Can override from .env
OUTPUT_FOLDER = os.getenv("AI_OUTPUT_FOLDER", "file_extracted")
OUTPUT_JSON = "product_summary.json"
RAW_OUTPUT_TXT = "raw_gemini_output.txt"
INCLUDE_IMAGES = False  # Keep false for now
# ======================================

# Try to clean the Gemini output
def extract_json_from_text(text):
    # Remove markdown code fences and extra text
    text = text.strip()
    # Capture JSON between ```json ... ``` or { ... }
    match = re.search(r'```json(.*?)```', text, re.DOTALL)
    if match:
        text = match.group(1).strip()
    elif text.startswith("```") and text.endswith("```"):
        text = text[3:-3].strip()
    # Trim anything before first { or after last }
    start = text.find("{")
    end = text.rfind("}") + 1
    if start != -1 and end != -1:
        text = text[start:end]
    return text


# ======================================
# STEP 1: Extract text from PDF
# ======================================
def extract_pdf_content(pdf_path, output_folder="file_extracted", include_images=False):
    os.makedirs(output_folder, exist_ok=True)
    doc = fitz.open(pdf_path)

    all_text = ""
    image_paths = []

    for page_num, page in enumerate(doc, start=1):
        text = page.get_text("text")
        all_text += f"\n--- Page {page_num} ---\n{text}"

        if include_images:
            for img_index, img in enumerate(page.get_images(full=True)):
                xref = img[0]
                base_image = doc.extract_image(xref)
                image_bytes = base_image["image"]
                image_ext = base_image["ext"]
                image_path = os.path.join(output_folder, f"page{page_num}_img{img_index}.{image_ext}")
                with open(image_path, "wb") as f:
                    f.write(image_bytes)
                image_paths.append(image_path)

    return all_text, image_paths


# ======================================
# STEP 2: Extract text from DOCX/DOC
# ======================================
def extract_docx_content(file_path):
    doc = Document(file_path)
    all_text = "\n".join([p.text for p in doc.paragraphs if p.text.strip()])
    return all_text


# ======================================
# STEP 3: Identify file type and extract text
# ======================================
def extract_file_content(file_path, include_images=False):
    ext = file_path.lower().split(".")[-1]
    if ext == "pdf":
        return extract_pdf_content(file_path, OUTPUT_FOLDER, include_images)
    elif ext in ["docx", "doc"]:
        text = extract_docx_content(file_path)
        return text, []  # no images in docx
    else:
        raise ValueError("❌ Unsupported file format. Use PDF, DOC, or DOCX.")


# ======================================
# STEP 4: Send extracted text to Gemini
# ======================================
def analyze_with_gemini(file_text, include_images=False, image_paths=None):
    print("🤖 Sending content to Gemini for structured analysis...", file=sys.stderr)

    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel(MODEL_NAME)

    # Optional note if images exist
    if include_images and image_paths:
        combined_text = file_text + "\n\n(Note: Images were extracted but not processed here.)"
    else:
        combined_text = file_text

    prompt = f"""
You are an expert AI trained to extract structured product information.

The following text is from a product brochure or catalog. 
It may contain details about multiple products.

For each product, extract and summarize:

1. Product Name
2. Key Features
3. Pricing Details
4. Customer Support Information
5. Loyalty or Rewards Programs
6. Any Other Notable Insights

Return a valid JSON in this exact format:

{{
  "products": [
    {{
      "product_name": "",
      "features": [],
      "pricing": "",
      "customer_support": "",
      "loyalty": "",
      "other_insights": ""
    }}
  ]
}}

Analyze this text:
{combined_text}
"""

    response = model.generate_content(prompt)
    return response.text


# ======================================
# STEP 5: Save structured data
# ======================================
def save_to_json(data, output_path):
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print(f"\n✅ JSON data saved successfully at: {output_path}", file=sys.stderr)


# ======================================
# STEP 6: Main Workflow
# ======================================
def main():
    # Get file path from command line argument
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "Missing file path. Usage: python pdf_summarization.py <pdf_path>"
        }))
        sys.exit(1)
    
    FILE_PATH = sys.argv[1]
    
    # Check if API key is available
    if not GEMINI_API_KEY:
        print(json.dumps({
            "success": False,
            "error": "GEMINI_API_KEY environment variable not set"
        }))
        sys.exit(1)
    
    # Check if file exists
    if not os.path.exists(FILE_PATH):
        print(json.dumps({
            "success": False,
            "error": f"File not found: {FILE_PATH}"
        }))
        sys.exit(1)
    
    try:
        print(f"📄 Extracting content from: {FILE_PATH}", file=sys.stderr)
        file_text, image_paths = extract_file_content(FILE_PATH, INCLUDE_IMAGES)

        print(f"📝 Extracted {len(file_text)} characters of text.", file=sys.stderr)
        if INCLUDE_IMAGES:
            print(f"🖼️ Extracted {len(image_paths)} images.", file=sys.stderr)
        else:
            print("🖼️ Skipping image extraction as configured.", file=sys.stderr)

        result = analyze_with_gemini(file_text, INCLUDE_IMAGES, image_paths)

        cleaned_result = extract_json_from_text(result)

        structured_data = json.loads(cleaned_result)
        print("\n✅ Extracted Product Information:", file=sys.stderr)
        print(json.dumps(structured_data, indent=2, ensure_ascii=False), file=sys.stderr)
        
        # Optional: Save to file
        save_to_json(structured_data, OUTPUT_JSON)
        
        # Output success JSON to stdout (this is what Node.js will capture)
        print(json.dumps({
            "success": True,
            "summary": structured_data
        }, ensure_ascii=False, indent=2))
        
    except json.JSONDecodeError as e:
        print(json.dumps({
            "success": False,
            "error": f"Invalid JSON from Gemini: {str(e)}",
            "raw_output": result if 'result' in locals() else None
        }), file=sys.stderr)
        
        # Save raw output to file for debugging
        with open(RAW_OUTPUT_TXT, "w", encoding="utf-8") as f:
            f.write(result if 'result' in locals() else 'No output')
        print(f"💾 Saved raw Gemini output to '{RAW_OUTPUT_TXT}'", file=sys.stderr)
        sys.exit(1)
        
    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": str(e)
        }))
        sys.exit(1)


# ======================================
# RUN
# ======================================
if __name__ == "__main__":
    main()