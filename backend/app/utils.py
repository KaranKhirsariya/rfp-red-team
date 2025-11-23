import io
from fastapi import UploadFile
import pypdf
import docx

async def parse_file(file: UploadFile) -> str:
    content = await file.read()
    filename = file.filename.lower()
    
    text = f"\n\n--- File: {file.filename} ---\n"
    
    if filename.endswith(".pdf"):
        try:
            pdf_reader = pypdf.PdfReader(io.BytesIO(content))
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        except Exception as e:
            text += f"[Error reading PDF: {str(e)}]"
            
    elif filename.endswith(".docx"):
        try:
            doc = docx.Document(io.BytesIO(content))
            for para in doc.paragraphs:
                text += para.text + "\n"
        except Exception as e:
            text += f"[Error reading DOCX: {str(e)}]"
            
    elif filename.endswith((".txt", ".md")):
        try:
            text += content.decode("utf-8")
        except Exception as e:
            text += f"[Error reading text file: {str(e)}]"
            
    else:
        text += "[Unsupported file format]"
        
    return text
