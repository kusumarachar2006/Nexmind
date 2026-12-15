import os
import fitz  # PyMuPDF
from docx import Document as DocxDocument
from PIL import Image

def extract_text_from_file(file_path: str, filename: str) -> tuple[str, bool, float]:
    """
    Extracts text and checks for embedded images/photographs.
    Returns: (extracted_text, has_images, confidence)
    """
    ext = os.path.splitext(filename)[1].lower()
    text = ""
    has_images = False
    confidence = 0.95

    try:
        if ext == ".pdf":
            doc = fitz.open(file_path)
            full_text = []
            total_images = 0
            
            for page_index in range(len(doc)):
                page = doc[page_index]
                page_text = page.get_text()
                full_text.append(page_text)
                image_list = page.get_images(full=True)
                total_images += len(image_list)

            text = "\n".join(full_text).strip()
            has_images = total_images > 0

            # If PDF has no selectable text (scanned PDF)
            if len(text) < 50:
                confidence = 0.75
                # Attempt OCR with pytesseract if available
                try:
                    import pytesseract
                    ocr_pages = []
                    for page in doc:
                        pix = page.get_pixmap()
                        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                        page_ocr = pytesseract.image_to_string(img)
                        ocr_pages.append(page_ocr)
                    text = "\n".join(ocr_pages).strip()
                except Exception:
                    pass

        elif ext == ".docx":
            doc = DocxDocument(file_path)
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            for table in doc.tables:
                for row in table.rows:
                    row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                    if row_text:
                        paragraphs.append(row_text)
            text = "\n".join(paragraphs).strip()
            has_images = len(doc.inline_shapes) > 0

        elif ext in [".jpg", ".jpeg", ".png"]:
            try:
                import pytesseract
                img = Image.open(file_path)
                text = pytesseract.image_to_string(img).strip()
                has_images = True
                confidence = 0.88
            except Exception:
                text = "(Scanned image report uploaded)"
                has_images = True
                confidence = 0.80

    except Exception as e:
        print(f"Extraction error for {filename}: {e}")
        text = f"Error extracting text from {filename}"
        confidence = 0.50

    return text, has_images, confidence
